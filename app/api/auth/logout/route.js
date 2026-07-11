export async function POST() {
  const response = Response.json({ message: 'Logged out' });
  response.headers.set('Set-Cookie', 'auth_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
  return response;
}
