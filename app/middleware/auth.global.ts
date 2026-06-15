// Глобальный middleware авторизации. SSR выключен — выполняется на клиенте.

// Публичные маршруты, доступные без входа.
const PUBLIC_ROUTES = ['/login', '/register'];

// Публичные префиксы (страницы просмотра задач и креаторов).
const PUBLIC_PREFIXES = ['/jobs', '/creators'];

const isPublic = (path: string): boolean => {
  if (PUBLIC_ROUTES.includes(path)) return true;

  for (const prefix of PUBLIC_PREFIXES) {
    if (path === prefix || path.startsWith(`${prefix}/`)) {
      // /jobs/new (создание) и /jobs/:id/edit (редактирование) требуют входа,
      // остальные просмотровые — публичны.
      if (path === '/jobs/new') return false;
      if (path.startsWith('/jobs/') && path.endsWith('/edit')) return false;
      return true;
    }
  }

  return false;
};

const isAuthPage = (path: string): boolean =>
  path === '/login' || path === '/register';

export default defineNuxtRouteMiddleware(async (to) => {
  const session = useUserSession();

  // На первой загрузке сессия может быть ещё не получена.
  if (!session.loggedIn.value && !session.user.value) {
    await session.fetch();
  }

  const loggedIn = Boolean(session.loggedIn.value);

  // Уже авторизован — нечего делать на страницах входа/регистрации.
  if (loggedIn && isAuthPage(to.path)) {
    return navigateTo('/');
  }

  // Не авторизован и маршрут не публичный — на вход.
  if (!loggedIn && !isPublic(to.path)) {
    return navigateTo('/login');
  }
});
