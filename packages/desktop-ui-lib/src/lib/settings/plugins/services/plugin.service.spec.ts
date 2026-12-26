import { of } from 'rxjs';
import { PluginService } from './plugin.service';

describe('PluginService', () => {
	it('verifies a plugin on the route of the API', () => {
		const post = jest.fn().mockReturnValue(of(true));
		const service = new PluginService({ post } as any, {} as any);

		service.verify({ pluginId: 'p1', versionId: 'v1', signature: 's1' }).subscribe();

		expect(post).toHaveBeenCalledWith(expect.stringMatching(/\/plugins\/p1\/verifications$/), {
			versionId: 'v1',
			signature: 's1'
		});
	});
});
