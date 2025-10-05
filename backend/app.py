from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import warnings

# Suppress scikit-learn warnings
warnings.filterwarnings("ignore", category=UserWarning)

# Initialize Flask app
app = Flask(__name__)
# Enable Cross-Origin Resource Sharing
CORS(app)

# --- Load the pre-trained models and required objects ---
try:
    model = joblib.load('LR_heart.pkl')
    scaler = joblib.load('scaler.pkl')
    columns = joblib.load('colums.pkl')
    print("Models and data loaded successfully.")
except FileNotFoundError as e:
    print(f"Error loading files: {e}. Make sure the .pkl files are in the same directory.")
    exit()

# Define the prediction endpoint
@app.route('/predict', methods=['POST'])
def predict():
    try:
        # Get data from the POST request
        data = request.get_json(force=True)
        
        # Create a numpy array from the input data in the correct order
        input_data = np.array([data[col] for col in columns]).reshape(1, -1)
        
        
        scaled_data = scaler.transform(input_data)
        
        # Make prediction using the fully scaled data
        prediction_result = model.predict(scaled_data)[0]
        prediction_proba = model.predict_proba(scaled_data)[0][1] 
        
        # Return the result as JSON
        return jsonify({
            'result': int(prediction_result),
            'probability': float(prediction_proba)
        })
    except Exception as e:
        print(f"Error during prediction: {e}")
        return jsonify({'error': str(e)}), 500

# Run the app
if __name__ == '__main__':
    app.run(port=5000, debug=True)