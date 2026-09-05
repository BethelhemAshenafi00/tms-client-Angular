import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import {
  addEntity,
  setAllEntities,
  withEntities,
} from '@ngrx/signals/entities';

import { Assessment, CreateAssessmentRequest } from '../models/assessment.model';
import { AssessmentService } from '../services/assessment.service';

export const AssessmentStore = signalStore(
  { providedIn: 'root' },

  // =========================
  // STATE
  // =========================
  withState({
    isLoading: false,
    error: null as string | null,
  }),

  // =========================
  // ENTITIES
  // =========================
  withEntities<Assessment>(),

  // =========================
  // METHODS
  // =========================
  withMethods((store, svc = inject(AssessmentService)) => ({

    // -----------------------------------------------
    // LOAD ALL ASSESSMENTS
    // GET /api/Assessment
    // -----------------------------------------------
    loadAll(): void {
      patchState(store, { isLoading: true, error: null });

      svc.getAll().subscribe({
        next: (items) => {
          patchState(store, setAllEntities(items), { isLoading: false });
        },
        error: (err) => {
          console.error('Failed to load assessments:', err);
          patchState(store, {
            isLoading: false,
            error: err?.error?.detail ?? err?.message ?? 'Failed to load assessments.',
          });
        },
      });
    },

    // -----------------------------------------------
    // CREATE ASSESSMENT
    // POST /api/Assessment
    // -----------------------------------------------
    create(
      payload: CreateAssessmentRequest,
      callback?: (err?: unknown) => void,
    ): void {
      patchState(store, { isLoading: true, error: null });

      svc.create(payload).subscribe({
        next: (created) => {
          patchState(store, addEntity(created), { isLoading: false });
          callback?.();
        },
        error: (err) => {
          console.error('Failed to create assessment:', err);
          patchState(store, {
            isLoading: false,
            error: err?.error?.detail ?? err?.message ?? 'Failed to create assessment.',
          });
          callback?.(err);
        },
      });
    },

    // -----------------------------------------------
    // CLEAR ERROR
    // -----------------------------------------------
    clearError(): void {
      patchState(store, { error: null });
    },
  })),
);
