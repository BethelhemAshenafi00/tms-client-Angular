import { inject } from '@angular/core';

import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';

import {
  removeEntity,
  setAllEntities,
  withEntities,
} from '@ngrx/signals/entities';

import { catchError, EMPTY } from 'rxjs';

import { Course } from '../models/course.model';
import { CourseService } from '../services/course.service';

export const CourseStore = signalStore(
  { providedIn: 'root' },

  // =========================
  // BASIC STATE
  // =========================
  withState({
    error: null as string | null,
    isLoading: false,
  }),

  // =========================
  // COURSE ENTITIES
  // =========================
  withEntities<Course>(),

  // =========================
  // METHODS
  // =========================
  withMethods((store, svc = inject(CourseService)) => ({
    // =========================
    // LOAD COURSES
    // =========================
    loadCourses() {
      patchState(store, {
        isLoading: true,
        error: null,
      });

      svc.getAll().subscribe({
        next: (courses) => {
          patchState(store, setAllEntities(courses), {
            isLoading: false,
          });
        },

        error: (err) => {
          console.error('Failed to load courses:', err);

          patchState(store, {
            isLoading: false,
            error: err?.error?.detail ?? 'Failed to load courses.',
          });
        },
      });
    },

    // =========================
    // OPTIMISTIC DELETE
    // =========================
    deleteCourse(id: number) {
      // 1. Take snapshot BEFORE changing state
      const previousSnapshot = store.entities();

      // 2. Remove immediately from UI
      patchState(store, removeEntity(id));

      // 3. Send DELETE request
      svc
        .delete(id)
        .pipe(
          catchError((err) => {
            console.error('Failed to delete course:', err);

            // 4. ROLLBACK
            patchState(store, setAllEntities(previousSnapshot));

            // 5. Store error
            patchState(store, {
              error:
                err?.error?.detail ??
                'Cannot delete course: active student enrollments exist.',
            });

            return EMPTY;
          }),
        )
        .subscribe();
    },

    // =========================
    // CLEAR ERROR
    // =========================
    clearError() {
      patchState(store, {
        error: null,
      });
    },
  })),
);
