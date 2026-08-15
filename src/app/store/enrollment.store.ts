import { computed, inject } from '@angular/core';
import {
  signalStore,
  withComputed,
  withMethods,
  patchState,
  withState,
} from '@ngrx/signals';
import {
  withEntities,
  setAllEntities,
  updateEntity,
} from '@ngrx/signals/entities';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, concatMap, tap, catchError, EMPTY, switchMap } from 'rxjs';

import { EnrollmentService } from '../services/enrollment.service';
import { Enrollment } from '../models/enrollment.model';
import { LiveSyncService } from '../services/live-sync.service';

export const EnrollmentStore = signalStore(
  { providedIn: 'root' },

  // =========================
  // BASIC STATE
  // =========================
  withState({
    isLoading: false,
    error: null as string | null,
  }),

  // =========================
  // ENROLLMENT ENTITIES
  // =========================
  withEntities<Enrollment>(),

  // =========================
  // COMPUTED STATE
  // =========================
  withComputed((store) => ({
    pendingCount: computed(
      () =>
        store.entities().filter((enrollment) => enrollment.status === 'Pending')
          .length,
    ),
  })),

  // =========================
  // METHODS
  // =========================
  withMethods(
    (
      store,
      api = inject(EnrollmentService),
      liveSync = inject(LiveSyncService),
    ) => ({
      // =========================
      // REAL-TIME SYNC LISTENER
      // =========================
      listenForLiveUpdates: rxMethod<void>(
        pipe(
          tap(() => liveSync.connect()),
          switchMap(() => liveSync.events$),
          tap((event) => {
            console.log('Real-time enrollment update:', event);

            patchState(
              store,
              updateEntity({
                id: event.id,
                changes: {
                  status: event.status,
                },
              }),
            );
          }),
        ),
      ),

      // =========================
      // LOAD ENROLLMENTS BY COURSE
      // =========================
      loadEnrollments: rxMethod<number>(
        pipe(
          tap(() => {
            patchState(store, {
              isLoading: true,
              error: null,
            });
          }),

          concatMap((courseId) =>
            api.getByCourse(courseId).pipe(
              tap((rows) => {
                patchState(store, setAllEntities(rows), {
                  isLoading: false,
                });
              }),

              catchError((err) => {
                console.error('Failed to load enrollments:', err);

                patchState(store, {
                  isLoading: false,
                  error:
                    err?.error?.detail ??
                    err?.message ??
                    'Failed to load enrollments.',
                });

                return EMPTY;
              }),
            ),
          ),
        ),
      ),

      // =========================
      // APPROVE ENROLLMENT
      // =========================
      approveEnrollment: rxMethod<{
        courseId: number;
        enrollmentId: string;
      }>(
        pipe(
          // -------------------------
          // OPTIMISTIC UPDATE
          // -------------------------
          tap(({ enrollmentId }) => {
            patchState(
              store,
              updateEntity({
                id: enrollmentId,
                changes: {
                  status: 'Approved',
                },
              }),
            );
          }),

          // -------------------------
          // SEND REQUEST TO API
          // -------------------------
          concatMap(({ courseId, enrollmentId }) =>
            api.approve(courseId, enrollmentId).pipe(
              tap(() => {
                console.log(`Enrollment ${enrollmentId} approved successfully`);
              }),

              // -------------------------
              // ROLLBACK IF API FAILS
              // -------------------------
              catchError((err) => {
                console.error('Failed to approve enrollment:', err);

                patchState(
                  store,
                  updateEntity({
                    id: enrollmentId,
                    changes: {
                      status: 'Pending',
                    },
                  }),
                );

                patchState(store, {
                  error:
                    err?.error?.detail ??
                    'Server rejected the approval. Check enrollment constraints.',
                });

                return EMPTY;
              }),
            ),
          ),
        ),
      ),
    }),
  ),
);
