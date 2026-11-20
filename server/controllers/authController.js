
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function generateToken(id) {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        {
            algorithm: 'HS256',
            expiresIn: process.env.JWT_EXPIRES_IN || '8h'
        }
    );
}

exports.login = async (req, res) => {
    try {

        const { email, password } = req.body || {};

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select('+password');

        if (
            !user ||
            !user.isActive ||
            !(await bcrypt.compare(password, user.password))
        ) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        res.status(200).json({

            token: generateToken(user._id),

            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }

        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: 'Login failed'
        });
    }
};

exports.getMe = async (req, res) => {

    res.status(200).json({
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role
    });

};

exports.changePassword = async (req, res) => {
    try {

        const { currentPassword, newPassword } = req.body || {};

        if (
            typeof currentPassword !== 'string' ||
            typeof newPassword !== 'string' ||
            newPassword.length < 12 ||
            Buffer.byteLength(newPassword, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Enter your current password and a new password of at least 12 characters and at most 72 bytes'
            });
        }

        const user = await User.findById(
            req.user._id
        ).select('+password');

        if (!(await bcrypt.compare(
            currentPassword,
            user.password
        ))) {
            return res.status(400).json({
                message: 'Current password is incorrect'
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);

        await user.save();

        res.status(200).json({
            message: 'Password updated successfully'
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: 'Unable to update password'
        });
    }
};
