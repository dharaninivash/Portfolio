export function onRequest() {
  return new Response('google-site-verification: google37667fe05ff7ba17.html', {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
