const authService = require('../services/auth_service');

exports.register = async (req, res) => {
    try {
        const result = await authService.createUser(req.body);
        res.status(201).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};