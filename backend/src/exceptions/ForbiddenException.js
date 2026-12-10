class ForbiddenException extends Error {
  constructor(message = "You do not have permission to perform this action") {
    super(message);
    this.name = "ForbiddenException";
    this.statusCode = 403;
  }
}
module.exports = { ForbiddenException };