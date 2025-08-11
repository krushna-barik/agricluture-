from sqlalchemy import text
from flask import Flask, request, jsonify, render_template, redirect, url_for, session
from flask_sqlalchemy import SQLAlchemy
from flask_mail import Mail, Message
import os
import pandas as pd
import joblib
from datetime import datetime, timedelta
import random

# Initialize Flask app
app = Flask(__name__)
app.secret_key = "supersecretkey"  # Change this in production

# Configure Database (PostgreSQL)
app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://postgres:Deba%401234@localhost/agriprophets'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# Configure Mail (Flask-Mail)
app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = 'omsundeepsahoo@gmail.com'
app.config['MAIL_PASSWORD'] = 'rqht wpsi jhxm kkkp'  # Use app-specific password
app.config['MAIL_DEFAULT_SENDER'] = 'omsundeepsahoo@gmail.com'
mail = Mail(app)


# Database model
class Report(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), db.ForeignKey('users.username'), nullable=False)
    message = db.Column(db.Text, nullable=False)
    submitted_at = db.Column(db.DateTime, default=db.func.current_timestamp())

class Users(db.Model):
    username = db.Column(db.String(50), primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    phone = db.Column(db.String(15), unique=True, nullable=False)
    password_hash = db.Column(db.Text, nullable=False)
    type = db.Column(db.String(10), nullable=False, default='user')
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())

# Create tables
with app.app_context():
    db.create_all()


@app.route('/')
def index():
    return render_template('index.html')

@app.route('/login')
def login():
    return render_template('login.html')

@app.route('/register')
def register():
    return render_template('register.html')

@app.route('/admin')
def admin_page():
    if "user" not in session or session["type"] != "admin":
        return redirect(url_for("login"))
    return render_template("admin.html")

@app.route('/predict')
def predict():
    if "user" not in session:
        return redirect(url_for("login"))
    return render_template('predict.html')

@app.route('/report')
def report():
    if "user" not in session:
        return redirect(url_for("login"))
    return render_template('report.html')

@app.route('/check_session')
def check_session():
    return jsonify({'logged_in': 'user' in session})

@app.route('/login', methods=['POST'])
def login_user():
    try:
        data = request.get_json()
        user = Users.query.filter_by(username=data['username']).first()
        if user.password_hash != data['password']:
            return jsonify({'message': 'Invalid username or password!'}), 401
        session["user"] = user.username
        session["type"] = user.type
        if user.type == 'admin':
            return jsonify({'message': 'Login successful!', 'redirect': url_for('admin_page')})
        return jsonify({'message': 'Login successful!', 'redirect': url_for('predict')})
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'message': 'Internal server error!'}), 500

@app.route('/logout')
def logout():
    session.pop("user", None)
    session.pop("type", None)
    return redirect(url_for("login"))

@app.route('/register', methods=['POST'])
def register_user():
    try:
        data = request.get_json()
        required_fields = ['username', 'name', 'email', 'phone', 'password']
        if not all(field in data for field in required_fields):
            return jsonify({'message': 'Missing required fields'}), 400
        existing_user = Users.query.filter(
            (Users.username == data['username']) | (Users.email == data['email'])
        ).first()
        if existing_user:
            return jsonify({'message': 'Username or email already exists!'}), 409
        new_user = Users(
            username=data['username'],
            name=data['name'],
            email=data['email'],
            phone=data['phone'],
            password_hash=data['password'],
            type=data.get('type', 'user')
        )
        db.session.add(new_user)
        db.session.commit()
        return jsonify({'message': 'User registered successfully!'}), 201
    except Exception as e:
        print(f"🔥 Error: {e}")
        return jsonify({'message': 'Internal server error!'}), 500

@app.route('/send-otp', methods=['POST'])
def send_otp():
    try:
        data = request.get_json()
        email = data.get('email')
        otp = data.get('otp')
        if not email or not otp:
            return jsonify({"message": "Email and OTP are required"}), 400
        print(f"Sending OTP {otp} to {email}")
        msg = Message(
            subject='🔐 Your OTP for AgriProphets Registration',
            recipients=[email],
            body=f"""
Hello,

Your One Time Password (OTP) for AgriProphets registration is: {otp}

Please do not share this OTP with anyone. It is valid for 5 minutes.

Thank you,
Team AgriProphets
"""
        )
        mail.send(msg)
        return jsonify({"success": True}), 200
    except Exception as e:
        print("Error:", e)
        return jsonify({"success": False}), 500
@app.route('/predict_process', methods=['POST'])
def predict_process():
    try:
        data = request.get_json()
        crop_name = data.get("crop_name").lower()
        if not crop_name:
            return jsonify({"message": "Crop name is required"}), 400

        # Load model and scaler
        model_path = f"models/{crop_name}_model.pkl"
        scaler_path = f"scaler.pkl"

        if not os.path.exists(model_path) or not os.path.exists(scaler_path):
            return jsonify({"message": f"Model or scaler not found for crop: {crop_name}"}), 404

        model = joblib.load(model_path)
        scaler = joblib.load(scaler_path)

        # Get external inputs
        base_date = datetime.strptime("2024-01-01", "%Y-%m-%d")
        fertilizer_price = db.session.execute(text("SELECT price FROM Fertilizer LIMIT 1")).scalar()
        petrol_price = db.session.execute(text("SELECT price FROM Petrol LIMIT 1")).scalar()
        rainfall = db.session.execute(text("SELECT rainfall FROM Rain LIMIT 1")).scalar()
        lag_price = db.session.execute(text(f"SELECT price FROM {crop_name.capitalize()} LIMIT 1")).scalar()
        db.session.commit()

        if None in (fertilizer_price, petrol_price, rainfall, lag_price):
            return jsonify({"message": "Required data is missing from the database!"}), 500

        # Define prediction logic
        def predict_price(fertilizer_price, petrol_price, current_price, date, rainfall_data):
            date = datetime.strptime(date, '%Y-%m-%d')
            input_data = pd.DataFrame({
                'ds': [pd.to_datetime(date)],
                'Fertilizer': [fertilizer_price],
                'Petrol Price': [petrol_price],
                'District Name': [0],
                'Lag_Price': [current_price] ,
                'Rainfall': [rainfall_data]
             })
            input_data = input_data.apply(pd.to_numeric, errors='coerce').fillna(0)
            feature_columns = ['ds', 'Fertilizer', 'Petrol Price', 'District Name', 'Lag_Price', 'Rainfall']
            input_data = input_data.reindex(columns=feature_columns, fill_value=0)
            input_data_scaled = scaler.transform(input_data)
            prediction = model.predict(input_data_scaled)
            return prediction[0] + random.uniform(-1, 1)* 20

        # Generate predictions for next 7 days
        predictions = []
        for i in range(7):
            future_date = (base_date + timedelta(days=i)).strftime("%Y-%m-%d")
            predicted_price = predict_price(fertilizer_price, petrol_price, lag_price, future_date, rainfall)
            predictions.append({
                "date": future_date,
                "prediction": round(float(predicted_price), 2)
            })
            lag_price = predicted_price + i * 5  

        return jsonify({
            "crop_name": crop_name,
            "predictions": predictions
        })

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"message": "Internal server error!"}), 500

@app.route('/update_prices', methods=['POST'])
def update_prices():
    try:
        data = request.get_json()
        db.session.execute(text("UPDATE Fertilizer SET price = :price"), {"price": data.get("fertilizer_price")})
        db.session.execute(text("UPDATE Petrol SET price = :price"), {"price": data.get("petrol_price")})
        db.session.execute(text("UPDATE Rain SET rainfall = :rainfall"), {"rainfall": data.get("rainfall")})
        db.session.execute(text("UPDATE Potato SET price = :price"), {"price": data.get("potato_price")})
        db.session.commit()
        return jsonify({"message": "Prices updated successfully!"}), 200
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"message": "Error updating prices"}), 500
    
@app.route('/submit_report', methods=['POST'])
def submit_report():
    if 'user' not in session:
        return jsonify({'message': 'User not logged in'}), 401

    data = request.get_json()
    message = data.get('message')
    if not message:
        return jsonify({'message': 'Message is required'}), 400

    new_report = Report(username=session['user'], message=message)
    db.session.add(new_report)
    db.session.commit()

    return jsonify({'message': 'Report submitted successfully'})

# GET all reports (admin only)
@app.route('/get_reports')
def get_reports():
    if "user" not in session or session["type"] != "admin":
        return jsonify([])

    reports = Report.query.order_by(Report.submitted_at.desc()).all()
    return jsonify([
        {
            "id": r.id,
            "username": r.username,
            "message": r.message,
            "submitted_at": r.submitted_at.isoformat()
        }
        for r in reports
    ])

# DELETE a report
@app.route('/delete_report/<int:report_id>', methods=['DELETE'])
def delete_report(report_id):
    if "user" not in session or session["type"] != "admin":
        return jsonify({"message": "Unauthorized"}), 401

    report = Report.query.get_or_404(report_id)
    db.session.delete(report)
    db.session.commit()
    return jsonify({"message": "Report deleted successfully"})

if __name__ == "__main__":
    app.run(debug=True)
