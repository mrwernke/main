export const CHECKS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyvmeAojxpa1Jb0nquUyq_GY0fN2LqqCueLuznq1JeD83pNKNOG9Lvelaoqe7X_VgPRhw/exec';

export function getDeviceId() {
  let uid = localStorage.getItem('wmr_uid');
  if (!uid) {
    uid = 'u_' + Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 8);
    localStorage.setItem('wmr_uid', uid);
  }
  return uid;
}
