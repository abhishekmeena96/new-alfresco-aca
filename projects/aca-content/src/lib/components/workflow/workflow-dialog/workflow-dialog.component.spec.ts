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

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WorkflowDialogComponent } from './workflow-dialog.component';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('WorkflowDialogComponent', () => {
  let component: WorkflowDialogComponent;
  let fixture: ComponentFixture<WorkflowDialogComponent>;
  let dialogRefSpy: jasmine.SpyObj<MatDialogRef<WorkflowDialogComponent>>;

  beforeEach(async () => {
    dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['close']);

    await TestBed.configureTestingModule({
      imports: [WorkflowDialogComponent, MatDialogModule, NoopAnimationsModule],
      providers: [{ provide: MatDialogRef, useValue: dialogRefSpy }]
    }).compileComponents();

    fixture = TestBed.createComponent(WorkflowDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should be invalid when no reviewers selected', () => {
    expect(component.isValid).toBeFalse();
  });

  it('should be valid when at least one reviewer is selected', () => {
    component.reviewers = [{ id: 'user1', firstName: 'John', lastName: 'Doe' } as any];
    fixture.detectChanges();
    expect(component.isValid).toBeTrue();
  });

  it('should return reviewer error when no reviewers', () => {
    expect(component.reviewerError).toBe('At least one reviewer is required');
  });

  it('should return null reviewer error when reviewers exist', () => {
    component.reviewers = [{ id: 'user1' } as any];
    expect(component.reviewerError).toBeNull();
  });

  it('should close dialog on cancel', () => {
    component.onCancel();
    expect(dialogRefSpy.close).toHaveBeenCalled();
  });

  it('should close dialog with people data on start', () => {
    const reviewerPerson = { id: 'user1', firstName: 'John', lastName: 'Doe' } as any;
    const approverPerson = { id: 'user2', firstName: 'Jane', lastName: 'Doe' } as any;
    component.reviewers = [reviewerPerson];
    component.approver = approverPerson;
    fixture.detectChanges();

    component.onStart();
    expect(dialogRefSpy.close).toHaveBeenCalledWith({
      reviewers: [reviewerPerson],
      approver: approverPerson
    });
  });

  it('should not close dialog on start when no reviewers', () => {
    component.onStart();
    expect(dialogRefSpy.close).not.toHaveBeenCalled();
  });
});
