const urls = {

  // User urls SQL
  RegistratieAanvraag: "/Auth/RegistratieAanvraag",

} as const;

type RequestUrlKey = keyof typeof urls;

export const RequestUrl = (url: RequestUrlKey): string => {
  return urls[url];
};