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

// ── Custom ─────────────────────────────────────────
// Reusable people search with chip-style multi-select.
// ADF provides no multi-select people input component;
// UserSelectionComponent is a single-select dialog, not
// an inline form field.
// This component fills that gap — inline autocomplete
// with tag-style selected items.
// Inspired by: ChangeOwnerDialogComponent →
//   UserSelectionComponent for QueriesApi.findPeople()
//   pattern, and Material chips + autocomplete examples.
// ────────────────────────────────────────────────────

import { Component, EventEmitter, Input, Output, inject, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, UntypedFormControl } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatIconModule } from '@angular/material/icon';
import { AlfrescoApiService } from '@alfresco/adf-content-services';
import { QueriesApi, Person, LazyApi } from '@alfresco/js-api';
import { debounceTime, switchMap, filter, map, catchError } from 'rxjs/operators';
import { of, Observable, from } from 'rxjs';

@Component({
  selector: 'app-people-chip-input',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatIconModule
  ],
  templateUrl: './people-chip-input.component.html',
  styleUrls: ['./people-chip-input.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class PeopleChipInputComponent {
  private readonly apiService = inject(AlfrescoApiService);

  @Input() label = 'Search people';
  @Input() placeholder = 'Type to search...';
  @Input() maxItems = 0;
  @Input() hintMessage = '';
  @Input() selected: Person[] = [];

  @Output() readonly selectionChange = new EventEmitter<Person[]>();

  readonly searchControl = new UntypedFormControl('');

  @LazyApi((self: PeopleChipInputComponent) => new QueriesApi(self.apiService.getInstance()))
  private readonly queriesApi: QueriesApi;

  readonly filteredPeople$: Observable<Person[]> = this.searchControl.valueChanges.pipe(
    debounceTime(300),
    filter((value) => typeof value === 'string' && value.length >= 2),
    switchMap((searchTerm) =>
      from(this.queriesApi.findPeople(searchTerm, { maxItems: 10 })).pipe(
        map((paging) => paging.list.entries.map((entry) => entry.entry)),
        catchError(() => of([]))
      )
    )
  );

  displayFn(person: Person): string {
    return person ? `${person.firstName} ${person.lastName}`.trim() : '';
  }

  onSelected(event: MatAutocompleteSelectedEvent): void {
    const person: Person = event.option.value;
    if (!person?.id) return;

    if (this.selected.some((p) => p.id === person.id)) return;

    if (this.maxItems > 0 && this.selected.length >= this.maxItems) return;

    this.selected = [...this.selected, person];
    this.selectionChange.emit(this.selected);
    this.searchControl.setValue('');
    event.option.deselect();
    event.option.focus();
  }

  remove(person: Person): void {
    this.selected = this.selected.filter((p) => p.id !== person.id);
    this.selectionChange.emit(this.selected);
  }
}
