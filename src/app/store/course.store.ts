import { inject } from '@angular/core';

import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';

import {
  addEntity,
  removeEntity,
  setAllEntities,
  updateEntity,
  withEntities,
} from '@ngrx/signals/entities';

import { catchError, EMPTY } from 'rxjs';

import { Course, CreateCourseRequest } from '../models/course.model';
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
    // CREATE COURSE
    // POST /api/v1/courses
    // =========================
    createCourse(newCourse: CreateCourseRequest, callback?: (err?: any) => void) {
      patchState(store, { isLoading: true, error: null });
      svc.create(newCourse).subscribe({
        next: (created) => {
          patchState(store, addEntity(created), { isLoading: false });
          if (callback) callback();
        },
        error: (err) => {
          console.error('Failed to create course:', err);
          patchState(store, {
            isLoading: false,
            error: err?.error?.detail ?? err?.message ?? 'Failed to create course.',
          });
          if (callback) callback(err);
        },
      });
    },

    // =========================
    // ASSIGN INSTRUCTOR
    // PUT /api/v1/courses/{id}/instructor
    // =========================
    assignInstructor(courseId: number, instructorName: string, callback?: (err?: any) => void) {
      // Optimistic update
      patchState(store, updateEntity({ id: courseId, changes: { instructorName } }));

      svc.assignInstructor(courseId, instructorName).subscribe({
        next: (updated) => {
          patchState(store, updateEntity({ id: courseId, changes: updated }));
          if (callback) callback();
        },
        error: (err) => {
          console.error('Failed to assign instructor:', err);
          if (callback) callback(err);
        },
      });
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
