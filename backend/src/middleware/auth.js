const jwt = require('jsonwebtoken');
const { UnauthorizedException } = require('../exceptions/UnauthorizedException');
const { ForbiddenException } = require('../exceptions/ForbiddenException');

function auth(req, res, next) {
    const [type, token] = (req.headers.authorization || '').split(' ');

    if (type !== 'Bearer' || !token) {
        return next(new UnauthorizedException());
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
        req.user = { id: Number(payload.sub), role: payload.role };
        next();
    } catch {
        next(new UnauthorizedException('Invalid or expired token'));
    }
}

function adminOnly(req, res, next) {
    if (req.user.role !== 'ADMIN') {
        return next(new ForbiddenException());
    }
    next();
}

module.exports = { auth, adminOnly };