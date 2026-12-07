// API-suunnitelman vastausmuoto
export const ok = (data) => ({success: true, data});

export const fail = (code, message, details) => ({
  success: false,
  error: {code, message, ...(details ? {details} : {})},
});
