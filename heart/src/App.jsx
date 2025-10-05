import { useState } from 'react';
import './index.css'; // We will use index.css for styling

function App() {
  // State to hold all form data with some sensible defaults
  const [formData, setFormData] = useState({
    Age: 54,
    Sex: 'M',
    ChestPainType: 'ATA',
    RestingBP: 140,
    Cholesterol: 196,
    FastingBS: 0,
    RestingECG: 'Normal',
    MaxHR: 165,
    ExerciseAngina: 'N',
    Oldpeak: 1.6,
    ST_Slope: 'Up',
  });

  // State for the prediction result, loading status, and errors
  const [prediction, setPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // A single handler to update the form data state
  const handleChange = (e) => {
    const { name, value, type } = e.target;
    // Convert to number if the input type is number
    const processedValue = type === 'number' ? Number(value) : value;
    setFormData(prevData => ({
      ...prevData,
      [name]: processedValue,
    }));
  };

  // Handler for form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setPrediction(null);
    setError('');

    // Transform frontend data to the one-hot encoded format for the backend
    const backendData = {
      Age: formData.Age,
      RestingBP: formData.RestingBP,
      Cholesterol: formData.Cholesterol,
      FastingBS: formData.FastingBS,
      MaxHR: formData.MaxHR,
      Oldpeak: formData.Oldpeak,
      Sex_M: formData.Sex === 'M' ? 1 : 0,
      ChestPainType_ATA: formData.ChestPainType === 'ATA' ? 1 : 0,
      ChestPainType_NAP: formData.ChestPainType === 'NAP' ? 1 : 0,
      ChestPainType_TA: formData.ChestPainType === 'TA' ? 1 : 0,
      RestingECG_Normal: formData.RestingECG === 'Normal' ? 1 : 0,
      RestingECG_ST: formData.RestingECG === 'ST' ? 1 : 0,
      ExerciseAngina_Y: formData.ExerciseAngina === 'Y' ? 1 : 0,
      ST_Slope_Flat: formData.ST_Slope === 'Flat' ? 1 : 0,
      ST_Slope_Up: formData.ST_Slope === 'Up' ? 1 : 0,
    };

    try {
      // Fetch request to the Flask backend
      const response = await fetch('http://127.0.0.1:5000/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(backendData),
      });

      if (!response.ok) throw new Error('Network response was not ok');

      const data = await response.json();
      setPrediction(data);
    } catch (error) {
      console.error("Error fetching prediction:", error);
      setError('Failed to get prediction. Ensure the Python backend server is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>Heart Disease Prediction</h1>
        <p>Enter patient details to predict the likelihood of heart disease.</p>
      </header>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="Age">Age</label>
            <input type="number" id="Age" name="Age" value={formData.Age} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label htmlFor="RestingBP">Resting Blood Pressure (mm Hg)</label>
            <input type="number" id="RestingBP" name="RestingBP" value={formData.RestingBP} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label htmlFor="Cholesterol">Cholesterol (mm/dl)</label>
            <input type="number" id="Cholesterol" name="Cholesterol" value={formData.Cholesterol} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label htmlFor="MaxHR">Maximum Heart Rate</label>
            <input type="number" id="MaxHR" name="MaxHR" value={formData.MaxHR} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label htmlFor="Oldpeak">Oldpeak (ST Depression)</label>
            <input type="number" step="0.1" id="Oldpeak" name="Oldpeak" value={formData.Oldpeak} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label htmlFor="Sex">Sex</label>
            <select id="Sex" name="Sex" value={formData.Sex} onChange={handleChange}>
              <option value="M">Male</option>
              <option value="F">Female</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="ChestPainType">Chest Pain Type</label>
            <select id="ChestPainType" name="ChestPainType" value={formData.ChestPainType} onChange={handleChange}>
              <option value="ATA">Atypical Angina (ATA)</option>
              <option value="NAP">Non-Anginal Pain (NAP)</option>
              <option value="ASY">Asymptomatic (ASY)</option>
              <option value="TA">Typical Angina (TA)</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="FastingBS">Fasting Blood Sugar (&gt; 120 mg/dl)</label>
            <select id="FastingBS" name="FastingBS" value={formData.FastingBS} onChange={handleChange}>
              <option value={1}>Yes</option>
              <option value={0}>No</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="RestingECG">Resting ECG</label>
            <select id="RestingECG" name="RestingECG" value={formData.RestingECG} onChange={handleChange}>
              <option value="Normal">Normal</option>
              <option value="ST">ST-T Wave Abnormality</option>
              <option value="LVH">Left Ventricular Hypertrophy</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="ExerciseAngina">Exercise-Induced Angina</label>
            <select id="ExerciseAngina" name="ExerciseAngina" value={formData.ExerciseAngina} onChange={handleChange}>
              <option value="Y">Yes</option>
              <option value="N">No</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="ST_Slope">ST Slope</label>
            <select id="ST_Slope" name="ST_Slope" value={formData.ST_Slope} onChange={handleChange}>
              <option value="Up">Upsloping</option>
              <option value="Flat">Flat</option>
              <option value="Down">Downsloping</option>
            </select>
          </div>
        </div>
        <button type="submit" className="predict-btn" disabled={isLoading}>
          {isLoading ? 'Predicting...' : 'Predict'}
        </button>
      </form>

      {error && <div id="result" className="error">{error}</div>}
      {prediction && (
        <div id="result" className={prediction.result === 1 ? 'danger' : 'success'}>
          <h2>Prediction Result</h2>
          <p className="result-text">
            {prediction.result === 1 ? 'High Risk of Heart Disease' : 'Low Risk of Heart Disease'}
          </p>
          <p>
            Confidence Score: <strong>{Math.round(prediction.probability * 100)}%</strong>
          </p>
        </div>
      )}
    </div>
  );
}

export default App;