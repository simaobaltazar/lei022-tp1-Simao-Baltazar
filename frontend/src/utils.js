export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("pt-PT");
}

export function validateUser(nameUser, email) {
  const errors = {};

  if (nameUser.trim() === "") {
    errors.nameUser = "O nome é obrigatório.";
  } else if (nameUser.length > 100) {
    errors.nameUser = "O nome tem no máximo 100 caracteres.";
  }

  if (email.trim() === "") {
    errors.email = "O email é obrigatório.";
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = "O email não é válido.";
  }

  return errors;
}
