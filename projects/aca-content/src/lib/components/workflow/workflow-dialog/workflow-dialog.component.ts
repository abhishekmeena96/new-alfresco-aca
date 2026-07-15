/*!
 * Copyright © 2005-2025 Hyland Software, Inc. and its affiliates. All rights reserved.
 *
 * Alfresco Example Content Application
 *
 * This file is part of the Alfresco Example Content Application.
 * If the software was purchased under a paid Alfresco license, the terms of
 * the paid license agreement will prevail. Otherwise, the software is
 * provided under the following open source license terms:
 *
 * The Alfresco Example Content Application is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Lesser General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * The Alfresco Example Content Application is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Lesser General Public License for more details.
 *
 * You should have received a copy of the GNU Lesser General Public License
 * from Hyland Software. If not, see <http://www.gnu.org/licenses/>.
 */

// ── Reuse ──────────────────────────────────────────
// Angular Core: Component, inject, ViewEncapsulation
// Angular Common: CommonModule for ngIf, ngFor etc.
// ── Reuse ──────────────────────────────────────────
// Angular Material: MatButtonModule, MatDialogModule +
//   MatDialogRef (Pattern A dialog)
// ── Reuse ──────────────────────────────────────────
// @ngx-translate: TranslatePipe for labels
// ── Reuse ──────────────────────────────────────────
// @alfresco/js-api: Person type — same as
//   UserSelectionComponent
// ── Custom ─────────────────────────────────────────
// ADF does not provide a workflow initiation dialog.
//   This is a custom dialog built with the Direct MatDialog
//   pattern (Pattern A in the component guide).
// Inspired by: ChangeOwnerDialogComponent for form layout,
//   form validation pattern, and MatDialogRef usage.
// PeopleChipInputComponent replaces plain text inputs
//   for people search with autocomplete + tag chips.
// ────────────────────────────────────────────────────

import { Component, inject, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { Person } from '@alfresco/js-api';
import { PeopleChipInputComponent } from '../../people-chip-input/people-chip-input.component';
import { WorkflowStartEvent } from '../workflow-models';

@Component({
  selector: 'app-workflow-dialog',
  imports: [CommonModule, MatButtonModule, MatDialogModule, TranslatePipe, PeopleChipInputComponent],
  templateUrl: './workflow-dialog.component.html',
  styleUrls: ['./workflow-dialog.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class WorkflowDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<WorkflowDialogComponent>);

  reviewers: Person[] = [];
  approver: Person | null = null;

  get isValid(): boolean {
    return this.reviewers.length >= 1;
  }

  get reviewerError(): string | null {
    if (this.reviewers.length === 0) {
      return 'At least one reviewer is required';
    }
    return null;
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onStart(): void {
    if (!this.isValid) return;

    const event: WorkflowStartEvent = {
      reviewers: this.reviewers,
      approver: this.approver
    };
    this.dialogRef.close(event);
  }

  onReviewersChange(people: Person[]): void {
    this.reviewers = people;
  }

  onApproverChange(people: Person[]): void {
    this.approver = people.length > 0 ? people[0] : null;
  }
}
