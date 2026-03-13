export function getLoggedUser() {
  try {
    return JSON.parse(localStorage.getItem('loggedUser'));
  } catch {
    return null;
  }
}

export function getLoggedUserId() {
  const user = getLoggedUser();
  const idVal = user?.user_id ?? user?.userId ?? user?.id ?? user?.userID ?? '';
  return String(idVal ?? '').trim();
}
