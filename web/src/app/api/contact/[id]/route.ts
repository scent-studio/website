import ContactMessage from '@/models/ContactMessage';
import { ApiError, deleted, ok, route } from '@/lib/http';

export const GET = route<{ id: string }>({ auth: 'admin' }, async ({ params }) => {
  const m = await ContactMessage.findByIdAndUpdate(params.id, { isRead: true }, { new: true });
  if (!m) throw ApiError.notFound('Message not found');
  return ok(m);
});
export const DELETE = route<{ id: string }>({ auth: 'admin' }, async ({ params }) => {
  if (!(await ContactMessage.findByIdAndDelete(params.id))) throw ApiError.notFound('Message not found');
  return deleted('Message deleted successfully');
});
