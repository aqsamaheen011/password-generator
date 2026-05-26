# SecurePass Generator - Professional Password Generation Tool

A comprehensive, professional-grade password generator and analyzer built with Python (Flask) backend and modern HTML/CSS/JavaScript frontend.

## Features

### 🔐 Core Features
- **Advanced Password Generation** - Customize length, character types, and special characters
- **Real-time Strength Analysis** - Evaluate password entropy and security level
- **Batch Generation** - Generate multiple passwords simultaneously
- **Password History** - Track and manage generated passwords
- **Dark/Light Theme** - User-friendly interface with theme support

### 📊 Analysis Capabilities
- Entropy calculation (bits)
- Character type detection (uppercase, lowercase, digits, symbols)
- Pattern recognition and vulnerability detection
- Strength scoring (Very Weak → Very Strong)
- Personalized recommendations

### 🛠️ Tools
1. **Dashboard** - Quick overview and statistics
2. **Advanced Generator** - Full customization options
3. **Strength Analyzer** - Deep password analysis
4. **Batch Generator** - Multiple password generation
5. **History Manager** - View and manage past passwords
6. **Settings** - Customize defaults and preferences

## Project Structure

```
password-generator/
├── backend/
│   ├── app.py                    # Flask application
│   ├── config.py                 # Configuration settings
│   ├── run.py                    # Entry point
│   ├── requirements.txt           # Python dependencies
│   ├── .env                       # Environment variables
│   │
│   ├── services/
│   │   ├── password_generator.py # Core generation logic
│   │   └── strength_checker.py   # Strength analysis
│   │
│   ├── routes/
│   │   └── api.py                # API endpoints
│   │
│   ├── models/
│   │   └── password_request.py   # Request/response schemas
│   │
│   ├── utils/
│   │   ├── logger.py             # Logging setup
│   │   └── exceptions.py         # Custom exceptions
│   │
│   └── tests/
│       ├── test_generator.py     # Generator tests
│       └── test_strength.py      # Strength checker tests
│
├── frontend/
│   ├── index.html                # Dashboard
│   ├── generator.html            # Advanced generator
│   ├── analyzer.html             # Strength analyzer
│   ├── batch.html                # Batch generator
│   ├── history.html              # Password history
│   ├── settings.html             # Settings page
│   │
│   └── assets/
│       ├── style.css             # Styling
│       ├── script.js             # Common utilities
│       ├── dashboard.js          # Dashboard logic
│       ├── generator.js          # Generator logic
│       ├── analyzer.js           # Analyzer logic
│       ├── batch.js              # Batch generation logic
│       ├── history.js            # History management
│       └── settings.js           # Settings logic
│
└── README.md                      # This file
```

## Installation & Setup

### Prerequisites
- Python 3.7+
- pip (Python package manager)
- Modern web browser

### Backend Setup

1. **Navigate to backend directory**
```bash
cd backend
```

2. **Create virtual environment (optional but recommended)**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Configure environment**
Edit `.env` file with your settings:
```
FLASK_ENV=development
FLASK_DEBUG=True
SECRET_KEY=your_secret_key_here
```

5. **Run the application**
```bash
python run.py
```

The server will start at `http://localhost:5000`

### Frontend Access

Simply open your browser and navigate to:
```
http://localhost:5000
```

All frontend files are served automatically by Flask.

## API Endpoints

### Generate Password
**POST** `/api/generate`
```json
{
    "length": 16,
    "use_uppercase": true,
    "use_lowercase": true,
    "use_digits": true,
    "use_symbols": false,
    "exclude_ambiguous": false,
    "custom_chars": null
}
```

### Batch Generate
**POST** `/api/batch-generate`
```json
{
    "count": 5,
    "length": 16,
    "use_uppercase": true,
    "use_lowercase": true,
    "use_digits": true,
    "use_symbols": false,
    "exclude_ambiguous": false
}
```

### Analyze Password
**POST** `/api/analyze`
```json
{
    "password": "MyPassword123!"
}
```

### Health Check
**GET** `/api/health`

### Get Configuration
**GET** `/api/config`

## Configuration

### Password Generation Settings
- **Minimum Length**: 8 characters
- **Maximum Length**: 128 characters
- **Default Length**: 16 characters

### Character Sets
- **Lowercase**: a-z (26 characters)
- **Uppercase**: A-Z (26 characters)
- **Digits**: 0-9 (10 characters)
- **Symbols**: !@#$%^&*()_+-=[]{}|;:,.<>? (32 characters)

### Ambiguous Characters
Automatically exclude confusing characters when enabled:
- i, l, 1, L, o, 0, O

## Usage Examples

### Generate a 20-character password with symbols
1. Go to Advanced Generator
2. Set length to 20
3. Enable Symbols checkbox
4. Click "Generate Password"

### Analyze password strength
1. Go to Strength Analyzer
2. Enter or paste your password
3. View detailed analysis including entropy and recommendations

### Generate 10 passwords for team
1. Go to Batch Generator
2. Set count to 10
3. Customize character types
4. Click "Generate Batch"
5. Download as text or CSV

## Testing

Run the test suite:
```bash
cd backend
pytest tests/ -v
pytest tests/ --cov=services  # With coverage
```

## Security Features

- ✅ Passwords generated locally (never stored on server by default)
- ✅ Entropy calculation for strength assessment
- ✅ Pattern detection for common weaknesses
- ✅ No password history persistence without user consent
- ✅ CORS enabled for flexible deployment
- ✅ Input validation and sanitization

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Responsive Design

The application is fully responsive and optimized for all device sizes:

### Breakpoints
- **Large Desktop**: 1024px and above
- **Tablet**: 768px - 1023px
- **Mobile**: 480px - 767px
- **Small Mobile**: Below 360px

### Features
- ✅ Mobile-first design approach
- ✅ Touch-friendly buttons (44x44px minimum)
- ✅ Adaptive typography scaling
- ✅ Responsive grid layouts
- ✅ Mobile hamburger navigation
- ✅ Keyboard-friendly inputs (prevents iOS zoom)
- ✅ Optimized touch interactions
- ✅ Dark mode support on all devices

### Mobile Testing
Test on different devices:
- **iOS**: iPhone 12, iPhone SE, iPad
- **Android**: Pixel 5, Samsung Galaxy S21
- **Tablets**: iPad Pro, Android tablets

Use browser DevTools (F12) → Device Emulation to test responsive behavior.

## Performance

- Fast password generation (< 100ms)
- Real-time strength analysis
- Efficient batch processing
- Local history storage (limit: 100 passwords)

## Customization

### Change Theme Colors
Edit `frontend/assets/style.css`:
```css
:root {
    --primary-color: #667eea;  /* Change this */
    --secondary-color: #764ba2;
    /* ... */
}
```

### Modify Password Rules
Edit `backend/config.py`:
```python
DEFAULT_LENGTH = 16  # Change default length
MIN_LENGTH = 8       # Change minimum length
MAX_LENGTH = 128     # Change maximum length
```

## Troubleshooting

### Server won't start
- Check if port 5000 is available
- Verify Python version is 3.7+
- Check for errors in .env file

### Frontend not loading
- Ensure backend server is running
- Check browser console for CORS errors
- Clear browser cache

### API calls failing
- Check backend console for errors
- Verify API endpoint URLs in script.js
- Check network tab in browser DevTools

## Future Enhancements

- [ ] Database storage for encrypted password vault
- [ ] User authentication and accounts
- [ ] Password breach checking (Have I Been Pwned API)
- [ ] Custom password rules/policies
- [ ] Mobile app version
- [ ] Keyboard pattern detection
- [ ] Two-factor authentication support
- [ ] Export to password managers

## License

This project is provided as-is for educational and personal use.

## Support

For issues, questions, or suggestions, please refer to the Help section in the Settings page.

## Changelog

### Version 1.0.0
- Initial release
- Basic password generation
- Strength analysis
- Batch generation
- Password history
- Dark/light theme support

---

**SecurePass Generator** - Generate Secure Passwords with Confidence! 🔐
