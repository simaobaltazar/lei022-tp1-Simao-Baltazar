class UnauthorizedException extends Error {
  constructor(message = "Authentication required") {
    super(message);
    this.name = "UnauthorizedException";
    this.statusCode = 401;
  }
}
module.exports = { UnauthorizedException };