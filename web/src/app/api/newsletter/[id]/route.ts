import Newsletter from '@/models/Newsletter';
import { ApiError, deleted, route } from '@/lib/http';

export const DELETE = route<{ id: string }>({ auth: 'admin' }, async ({ params }) => {
  if (!(await Newsletter.findByIdAndDelete(params.id))) throw ApiError.notFound('Subscriber not found');
  return deleted('Subscriber deleted successfully');
});
