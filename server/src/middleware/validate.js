/**
 * validate(schema) — expects a plain object whose keys are field names
 * and values are { required, type, min, max, label } descriptors.
 *
 * Usage:
 *   router.post('/', validate({ title: { required: true, type: 'string', label: 'Event title' } }), handler)
 */
module.exports = function validate(schema) {
  return (req, res, next) => {
    const errors = [];

    for (const [field, rules] of Object.entries(schema)) {
      const value = req.body[field];
      const label = rules.label || field;

      if (rules.required && (value === undefined || value === null || value === '')) {
        errors.push(`${label} is required.`);
        continue;
      }

      if (value !== undefined && value !== null && value !== '') {
        if (rules.type === 'string' && typeof value !== 'string') {
          errors.push(`${label} must be a string.`);
        }
        if (rules.type === 'number') {
          const num = Number(value);
          if (isNaN(num)) errors.push(`${label} must be a number.`);
          else {
            if (rules.min !== undefined && num < rules.min)
              errors.push(`${label} must be at least ${rules.min}.`);
            if (rules.max !== undefined && num > rules.max)
              errors.push(`${label} must be at most ${rules.max}.`);
          }
        }
        if (rules.type === 'email') {
          const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRe.test(String(value)))
            errors.push(`${label} must be a valid email address.`);
        }
        if (rules.type === 'phone') {
          const digits = String(value).replace(/\D/g, '');
          const phoneRe = /^\+?[0-9\s\-]{7,15}$/;
          if (!phoneRe.test(String(value).trim()) || digits.length < 7 || digits.length > 15)
            errors.push(`${label} must be a valid phone number (7–15 digits).`);
        }
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors });
    }

    next();
  };
};
