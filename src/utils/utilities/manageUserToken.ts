const getAccessToken = () => localStorage.getItem("token");

const deleteAccessToken = () => localStorage.removeItem("token");

const addAccessToken = (key: string , value: string) => localStorage.setItem(key, value);

export {getAccessToken, addAccessToken, deleteAccessToken}