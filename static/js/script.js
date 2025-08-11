const loader = document.getElementById("loaderWrapper")
function setLoader(){
    loader.style.display='flex'
}
function disLoader(){
    loader.style.display='none'
}

document.addEventListener('DOMContentLoaded', () => {
    const predictForm = document.getElementById('predictForm');
    const reportForm = document.getElementById('reportForm');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const logoutButton = document.getElementById('logoutButton');
    const regBtn = document.getElementById("regBtn")
    fetch('/check_session')
        .then(response => response.json())
        .then(data => {
            if (data.logged_in) {
                document.getElementById("logoutButton").style.display = "block"; // Show logout button
            }
        })
        .catch(error => console.error('Error:', error));

    if (predictForm || reportForm) {
        // Check if user is logged in
        fetch('/check_session')
            .then(response => response.json())
            .then(data => {
                if (!data.logged_in) {
                    alert('You must be logged in to access this page.');
                    window.location.href = '/login';
                }
            })
            .catch(error => console.error('Error:', error));
    }

    if (logoutButton) {
        logoutButton.addEventListener('click', function (event) {
            event.preventDefault();
            fetch('/logout')
                .then(() => {
                    window.location.href = "/login"; // Redirect to login after logout
                })
                .catch(error => console.error('Logout Error:', error));
        });
    }

    if (predictForm) {
        predictForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(predictForm);
            const data = Object.fromEntries(formData);
            const response = await fetch('/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });
            const result = await response.json();
            document.getElementById('message').innerText = result.message + (result.prediction_id ? ` Prediction ID: ${result.prediction_id}` : '');
        });
    }

    if (reportForm) {
        reportForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(reportForm);
            const data = Object.fromEntries(formData);
            const response = await fetch('/report', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });
            const result = await response.json();
            document.getElementById('message').innerText = result.message;
        });
    }

    // Translation functionality
    const translations = {
        en: {
            home: 'Home',
            login: 'Login',
            predict: 'Predict',
            report: 'Report',
            welcome: 'Welcome to AgriProphets',
            intro: 'Your one-stop solution for accurate agricultural predictions and reports.',
            username: 'Username',
            password: 'Password',
            registerButton: 'Register Here',
            name: 'Name',
            email: 'Email',
            location: 'Location',
            phone: 'Phone Number',
            confirmPassword: 'Confirm Password',
            register: 'Register',
        },
        hi: {
            home: 'होम',
            login: 'लॉगिन',
            predict: 'भविष्यवाणी',
            report: 'रिपोर्ट',
            welcome: 'अग्रिप्रोफेट्स में आपका स्वागत है',
            intro: 'सटीक कृषि पूर्वानुमान और रिपोर्ट के लिए आपका एकमात्र समाधान।',
            username: 'उपयोगकर्ता नाम',
            password: 'पासवर्ड',
            registerButton: 'पंजीकृत करें',
            name: 'नाम',
            email: 'ईमेल',
            location: 'स्थान',
            phone: 'फोन नंबर',
            confirmPassword: 'पासवर्ड की पुष्टि करें',
            register: 'पंजीकृत',
        },
        bn: {
            home: 'হোম',
            login: 'লগইন',
            predict: 'ভবিষ্যদ্বাণী',
            report: 'রিপোর্ট',
            welcome: 'অ্যাগ্রি প্রফেটসে আপনাকে স্বাগতম',
            intro: 'সঠিক কৃষি পূর্বাভাস এবং প্রতিবেদন জন্য আপনার একক সমাধান।',
            username: 'ব্যবহারকারীর নাম',
            password: 'পাসওয়ার্ড',
            registerButton: 'নিবন্ধন করুন',
            name: 'নাম',
            email: 'ইমেইল',
            location: 'অবস্থান',
            phone: 'ফোন নম্বর',
            confirmPassword: 'পাসওয়ার্ড নিশ্চিত করুন',
            register: 'নিবন্ধন',
        },
        ta: {
            home: 'முகப்பு',
            login: 'உள்நுழைக',
            predict: 'பரிசீலனை',
            report: 'அறிக்கை',
            welcome: 'அக்ரிப்ரொப்ஷெட் உங்கள் வரவேற்பு',
            intro: 'சரியான விவசாய முன்னறிவிப்பு மற்றும் அறிக்கைகளுக்கான உங்கள் ஒரே நிலைத் தீர்வு.',
            username: 'பயனர் பெயர்',
            password: 'கடவுச்சொல்',
            registerButton: 'பதிவு செய்யவும்',
            name: 'பெயர்',
            email: 'மின்னஞ்சல்',
            location: 'இடம்',
            phone: 'தொலைபேசி எண்',
            confirmPassword: 'கடவுச்சொல்லை உறுதிசெய்க',
            register: 'பதிவு',
        },
        te: {
            home: 'హోమ్',
            login: 'లాగిన్',
            predict: 'అంచనా',
            report: 'రిపోర్ట్',
            welcome: 'అగ్రిప్రొఫెట్లకు స్వాగతం',
            intro: 'సరిగ్గా వ్యవసాయ అంచనాలు మరియు నివేదికల కోసం మీ ఒక్కటే పరిష్కారం.',
            username: 'ఉపయోగదారు పేరు',
            password: 'పాస్వర్డ్',
            registerButton: 'నమోదు చేయండి',
            name: 'పేరు',
            email: 'ఇమెయిల్',
            location: 'స్థానం',
            phone: 'ఫోన్ నంబర్',
            confirmPassword: 'పాస్వర్డ్ను ధృవీకరించండి',
            register: 'నమోదు',
        },
        kn: {
            home: 'ಮನೆ',
            login: 'ಲಾಗಿನ್',
            predict: 'ಭವಿಷ್ಯವಾಣಿ',
            report: 'ಅಹवालು',
            welcome: 'ಅಗ್ರಿಪ್ರೊಫೆಟ್ಸ್ ಗೆ ಸ್ವಾಗತ',
            intro: 'ತ Accurate ಕೃಷಿ ಮುನ್ಸೂಚನೆ ಮತ್ತು ವರದಿಗಳಿಗಾಗಿ ನಿಮ್ಮ ಒಬ್ಬೋ ಪರಿಹಾರ.',
            username: 'ಬಳಕೆದಾರ ಹೆಸರು',
            password: 'ಪಾಸ್ವರ್ಡ್',
            registerButton: 'ನೊಂದಣಿ',
            name: 'ಹೆಸರು',
            email: 'ಇಮೇಲ್',
            location: 'ಸ್ಥಳ',
            phone: 'ದೂರವಾಣಿ ಸಂಖ್ಯೆ',
            confirmPassword: 'ಪಾಸ್ವರ್ಡ್ ದೃಢೀಕರಿಸಿ',
            register: 'ನೋಂದಣಿ',
        },
        gu: {
            home: 'મુખ્ય પાનું',
            login: 'લોગિન',
            predict: 'અગાઉનો અંદાજ',
            report: 'અહેવાલ',
            welcome: 'એગ્રીપ્રોફેટ્સમાં આપનું સ્વાગત છે',
            intro: 'સચોટ કૃષિ આગાહીઓ અને અહેવાલો માટે તમારું એકમાત્ર ઉકેલ.',
            username: 'વપરાશકર્તાનું નામ',
            password: 'પાસવર્ડ',
            registerButton: 'નોંધણી કરો',
            name: 'નામ',
            email: 'ઇમેઇલ',
            location: 'સ્થાન',
            phone: 'ફોન નંબર',
            confirmPassword: 'પાસવર્ડની પુષ્ટિ કરો',
            register: 'નોંધણી',
        }
    };

    const languageSelect = document.getElementById('languageSelect');
    languageSelect.addEventListener('change', () => {
        const selectedLanguage = languageSelect.value;
        applyTranslations(selectedLanguage);
    });

    function applyTranslations(language) {
        const elementsToTranslate = document.querySelectorAll('[data-translate-key]');
        elementsToTranslate.forEach(el => {
            const key = el.getAttribute('data-translate-key');
            if (translations[language] && translations[language][key]) {
                el.textContent = translations[language][key];
            }
        });
    }

    // Initialize translations on page load
    applyTranslations(languageSelect.value || 'en');
});

document.addEventListener('DOMContentLoaded', function () {
    const loginForm = document.querySelector('#loginForm');
    const registerForm = document.querySelector('#registerForm');

    // 🔹 Handle Login Form Submission
    if (loginForm) {
        loginForm.addEventListener('submit', async function (event) {
            event.preventDefault(); // ✅ Prevent default form submission

            // ✅ Manually construct JSON object
            const data = {
                username: document.getElementById("username").value,
                password: document.getElementById("password").value
            };

            try {
                const response = await fetch('/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data) // ✅ Convert to JSON string
                });

                const result = await response.json();
                alert(result.message);

                if (response.ok) {
                    document.getElementById("logoutButton").style.display = "block";
                    window.location.href = result.redirect;
                }
            } catch (error) {
                console.error('Error:', error);
            }
        });
    }


});

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();
const sendOTP = async (email, data1) => {
    setLoader()
    const otp = generateOTP();

    try {
        const data = {
            email: email,
            otp: otp
        };

        const response = await fetch('/send-otp', {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.success) {
            disLoader()
            const { value: userOTP } = await Swal.fire({
                title: `Enter the OTP sent to ${email}`,
                input: "text",
                inputLabel: "If not Found chek the spam",
                inputPlaceholder: "Enter your 6-digit OTP",
                showCancelButton: true,
                confirmButtonText: 'Verify',
                preConfirm: (inputOtp) => {
                    if (!inputOtp || inputOtp !== otp) {
                        Swal.showValidationMessage('❌ Invalid OTP. Please try again.');
                    }
                    return inputOtp;
                }
            });

            if (userOTP === otp) {
                regUser(data1)
                // ✅ Proceed to submit form or call the register function here
                // Example: document.getElementById("registerForm").submit();
            }
        } else {
            throw new Error("Failed to send OTP");
            return false
        }

    } catch (error) {
        console.error(error);
        Swal.fire({
            title: "Error!",
            text: "Unable to send OTP. Please try again.",
            icon: "error",
            timer: 2000,
            showConfirmButton: false
        });
    }
};
regBtn.addEventListener("click", async (event) => {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const name = document.getElementById("name").value.trim();
    const location = document.getElementById("location").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirm_password").value;

    // ✅ Validation functions
    const isValidEmail = (email) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const isValidPhone = (phone) =>
        /^[6-9]\d{9}$/.test(phone);  // Indian 10-digit phone numbers starting with 6-9

    const isStrongPassword = (pwd) =>
        /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/.test(pwd); // Min 6 chars, letter & number

    const isValidUsername = (username) =>
        /^[a-zA-Z0-9_]{3,20}$/.test(username); // Letters, numbers, underscore. Min 3 chars

    // ❌ Field Validations
    if (!username || !name || !location || !email || !phone || !password || !confirmPassword) {
        alert("❌ Please fill in all fields.");
        return;
    }

    if (!isValidUsername(username)) {
        alert("❌ Username must be 3-20 characters and only contain letters, numbers, or underscores.");
        return;
    }

    if (!isValidEmail(email)) {
        alert("❌ Invalid email format.");
        return;
    }

    if (!isValidPhone(phone)) {
        alert("❌ Invalid phone number. Must be 10 digits and start with 6-9.");
        return;
    }

    if (!isStrongPassword(password)) {
        alert("❌ Password must be at least 6 characters long and include at least one letter and one number.");
        return;
    }

    if (password !== confirmPassword) {
        alert("❌ Password and Confirm Password do not match!");
        return;
    }

    const data = {
        username,
        name,
        location,
        email,
        phone,
        password,
        confirmPassword
    };

    const send = sendOTP(email, data)





});


const regUser = async (data) => {
    console.log(data);

    try {
        const response = await fetch('/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        console.log("Result", result);


        if (response.ok) {
          
            await Swal.fire({
                icon: 'success',
                title: 'Registration Successful!',
                text: result.message,
                timer: 2000,
                showConfirmButton: false
            }).then(() => {
                window.location.href = '/login';
            })

        }
    } catch (error) {
        console.error('Error:', error);
        alert("❌ Registration failed. Please try again.");
    }
}