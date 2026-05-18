/**
 * API Integration Service
 * 
 * This service acts as the bridge between the React frontend and your
 * Python machine learning model backend (e.g., Flask, FastAPI, or Django).
 * 
 * To connect your model:
 * 1. Start your PyTorch / TensorFlow REST server.
 * 2. Update the `BACKEND_API_URL` below.
 * 3. Uncomment the fetch pipeline inside the `runAIAnalysis` function.
 */

const BACKEND_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Sends a chest CT scan image slice and metadata to the ML model backend
 * for neural network classification and Grad-CAM activation mapping.
 * 
 * @param {File} imageFile - The uploaded axial scan file (PNG, JPG, or DICOM preview).
 * @param {Object} patientMetadata - Demographics input (name, age, gender, smoker, history, scanDate).
 * @returns {Promise<Object>} - Calibrated prediction, stage, Grad-CAM hotspot, and radiological findings.
 */
export const runAIAnalysis = async (imageFile, patientMetadata) => {
  // 1. Prepare Multipart Form Data payload
  const formData = new FormData();
  formData.append('file', imageFile);
  formData.append('patientId', patientMetadata.id);
  formData.append('name', patientMetadata.name);
  formData.append('age', patientMetadata.age);
  formData.append('gender', patientMetadata.gender);
  formData.append('smoker', patientMetadata.smoker);
  formData.append('history', patientMetadata.history);
  formData.append('scanDate', patientMetadata.scanDate);

  try {
    // =========================================================================
    // 🧬 UNCOMMENT THIS BLOCK TO INTEGRATE YOUR ACTUAL MACHINE LEARNING MODEL
    // =========================================================================
    /*
    const response = await fetch(`${BACKEND_API_URL}/predict`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error(`AI model query failed with status: ${response.status}`);
    }
    
    const mlResult = await response.json();
    return {
      id: patientMetadata.id,
      name: patientMetadata.name,
      age: parseInt(patientMetadata.age),
      gender: patientMetadata.gender,
      smoker: patientMetadata.smoker,
      history: patientMetadata.history,
      scanDate: patientMetadata.scanDate,
      
      // ML predictions from your Python server:
      prediction: mlResult.prediction, // "Malignant" | "Benign" | "Normal"
      confidence: parseFloat(mlResult.confidence), // percentage e.g. 94.2
      stage: mlResult.stage, // e.g. "Stage I", "Stage II", "Stage III", "Benign Nodule", "No Stage"
      noduleSize: mlResult.noduleSize, // e.g. "1.8 cm"
      noduleLocation: mlResult.noduleLocation, // e.g. "Right Upper Lobe"
      findings: mlResult.findings, // radiologist text summary
      
      // Grad-CAM Heatmap focal points (0 to 400 space):
      noduleX: mlResult.noduleX !== undefined ? mlResult.noduleX : null,
      noduleY: mlResult.noduleY !== undefined ? mlResult.noduleY : null,
      noduleRadius: mlResult.prediction === 'Normal' ? 0 : (mlResult.prediction === 'Malignant' ? 15 : 8),
      intensity: mlResult.prediction === 'Normal' ? 0 : (mlResult.prediction === 'Malignant' ? 0.85 : 0.5),
      camHeatX: mlResult.noduleX !== undefined ? mlResult.noduleX : null,
      camHeatY: mlResult.noduleY !== undefined ? mlResult.noduleY : null,
      camHeatRadius: mlResult.prediction === 'Normal' ? 0 : (mlResult.prediction === 'Malignant' ? 28 : 16),
      
      status: mlResult.prediction === 'Malignant' ? 'Tumor Board Review' : (mlResult.prediction === 'Benign' ? 'Monitored' : 'Cleared'),
      customImageSrc: patientMetadata.customImageSrc
    };
    */

    // =========================================================================
    // 💡 FRONTEND FALLBACK (Simulated response until Python ML server is booted)
    // =========================================================================
    return new Promise((resolve) => {
      setTimeout(() => {
        const isMalignant = patientMetadata.prediction === 'Malignant';
        const isBenign = patientMetadata.prediction === 'Benign';
        const isNormal = patientMetadata.prediction === 'Normal';

        resolve({
          id: patientMetadata.id,
          name: patientMetadata.name,
          age: parseInt(patientMetadata.age),
          gender: patientMetadata.gender,
          smoker: patientMetadata.smoker,
          history: patientMetadata.history,
          scanDate: patientMetadata.scanDate,
          
          prediction: patientMetadata.prediction,
          confidence: parseFloat(patientMetadata.confidence),
          stage: patientMetadata.stage,
          noduleSize: patientMetadata.noduleSize || (isNormal ? 'N/A' : (isMalignant ? '1.8 cm' : '0.8 cm')),
          noduleLocation: patientMetadata.noduleLocation || (isNormal ? 'N/A' : (isMalignant ? 'Right Upper Lobe (Subpleural)' : 'Left Lower Lobe (Subpleural)')),
          findings: patientMetadata.findings,
          
          noduleX: isNormal ? null : (patientMetadata.noduleX !== undefined ? patientMetadata.noduleX : 200),
          noduleY: isNormal ? null : (patientMetadata.noduleY !== undefined ? patientMetadata.noduleY : 150),
          noduleRadius: isNormal ? 0 : (isMalignant ? 15 : 8),
          intensity: isNormal ? 0 : (isMalignant ? 0.85 : 0.5),
          camHeatX: isNormal ? null : (patientMetadata.noduleX !== undefined ? patientMetadata.noduleX : 200),
          camHeatY: isNormal ? null : (patientMetadata.noduleY !== undefined ? patientMetadata.noduleY : 150),
          camHeatRadius: isNormal ? 0 : (isMalignant ? 28 : 16),
          
          status: isMalignant ? 'Tumor Board Review' : (isBenign ? 'Monitored' : 'Cleared'),
          customImageSrc: patientMetadata.customImageSrc
        });
      }, 500);
    });
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};
