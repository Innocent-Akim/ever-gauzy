import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NbLayoutModule, NbOverlayContainerAdapter, NbOverlayModule, NbThemeModule } from '@nebular/theme';
import { Actions } from '@ngneat/effects-ng';
import { EMPTY } from 'rxjs';
import { PluginCategoryQuery } from '../+state';
import { PluginMarketplaceUtilsService } from '../plugin-marketplace-utils.service';
import { PluginMarketplaceFilterComponent } from './plugin-marketplace-filter.component';

describe('PluginMarketplaceFilterComponent search suggestions', () => {
	let fixture: ComponentFixture<PluginMarketplaceFilterComponent>;

	beforeEach(() => {
		TestBed.configureTestingModule({
			imports: [
				PluginMarketplaceFilterComponent,
				NbThemeModule.forRoot(),
				NbLayoutModule,
				NbOverlayModule.forRoot()
			],
			providers: [
				{ provide: Actions, useValue: { dispatch: jest.fn() } },
				{
					provide: PluginCategoryQuery,
					useValue: { isLoading$: EMPTY, activeCategories$: EMPTY, hasNext$: EMPTY }
				},
				{
					provide: PluginMarketplaceUtilsService,
					useValue: { getStatusBadgeStatus: () => 'basic', getPluginTypeBadgeStatus: () => 'basic' }
				}
			]
		});
		// The page's layout, which holds the overlays in the app
		TestBed.inject(NbOverlayContainerAdapter).setContainer(document.body);
		fixture = TestBed.createComponent(PluginMarketplaceFilterComponent);
		fixture.componentInstance.plugins = [{ name: 'Time Tracker', author: 'Ever' }] as any;
		fixture.detectChanges();
	});

	it('offers the suggestions in a list attached to the search field, not as text under it', () => {
		const element: HTMLElement = fixture.nativeElement;

		expect(element.querySelector('input[formControlName="search"]').getAttribute('role')).toBe('combobox');
		expect(element.querySelector('nb-option')).toBeNull();
	});

	/** Lets the debounced streams of the form and of the filter service settle. */
	const settle = async (ms: number) => {
		await new Promise((resolve) => setTimeout(resolve, ms));
		fixture.detectChanges();
	};

	const type = (text: string) => {
		const input: HTMLInputElement = fixture.nativeElement.querySelector('input[formControlName="search"]');
		input.focus();
		input.value = text;
		input.dispatchEvent(new Event('input'));
		return input;
	};

	it('fills the search with the suggestion picked', async () => {
		await settle(400);
		type('Time');
		// Longer than the round trip of the filter through the service: the list stays open
		await settle(800);

		const options = Array.from(document.querySelectorAll<HTMLElement>('nb-option'));
		expect(options.map((option) => option.textContent.trim())).toEqual(['Time Tracker']);
		options[0].click();
		expect(fixture.componentInstance.filterForm.value.search).toBe('Time Tracker');
	});

	it('keeps what is typed while the previous filter is applied', async () => {
		await settle(400);
		type('Time');
		await settle(400);
		const input = type('Time Tracker');
		await settle(280);

		expect(input.value).toBe('Time Tracker');
	});
});
