import React, { useState, useRef, useEffect } from "react";
import * as faceapi from "@vladmandic/face-api";
import Header from "./components/Header";
import Footer from "./components/Footer";

export default function App() {
  const [image, setImage] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const imageRef = useRef();
  const canvasRef = useRef();

  useEffect(() => {
    const loadModels = async () => {
      try {
        // Load models without explicit TensorFlow.js backend initialization
        const MODEL_URL = "/models";
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL),
        ]);
        console.log("✅ Models Loaded");
      } catch (err) {
        console.error("Failed to load models:", err);
        setError("Failed to load AI models. Please check your internet connection.");
      }
    };
    loadModels();
  }, []);

  const handleDetect = async () => {
    if (!imageRef.current) return;
    setLoading(true);
    setError(null);

    try {
      // Perform detection without explicit TensorFlow.js backend initialization
      const detections = await faceapi
        .detectAllFaces(imageRef.current, new faceapi.TinyFaceDetectorOptions())
        .withAgeAndGender();

      setResults(detections);
      
      const canvas = canvasRef.current;
      const displaySize = {
        width: imageRef.current.width,
        height: imageRef.current.height,
      };
      faceapi.matchDimensions(canvas, displaySize);
      const resized = faceapi.resizeResults(detections, displaySize);
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      faceapi.draw.drawDetections(canvas, resized);

      resized.forEach((result) => {
        const { age, gender, genderProbability } = result;
        new faceapi.draw.DrawTextField(
          [
            `${Math.round(age)} yrs`,
            `${gender} ${(genderProbability * 100).toFixed(0)}%`,
          ],
          result.detection.box.bottomLeft
        ).draw(canvas);
      });
    } catch (err) {
      console.error("Detection error:", err);
      setError("Failed to detect faces. Please try another image.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(URL.createObjectURL(file));
      setResults(null);
      setError(null);
    }
  };

  const clearImage = () => {
    setImage(null);
    setResults(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-950 text-gray-100">
      <Header />
      
      {/* HERO SECTION */}
      <section className="py-16 md:py-24" id="home">
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <div className="text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              AI-Powered Age & Gender Detection
            </h1>
            <p className="text-gray-400 text-lg mb-8 max-w-lg mx-auto md:mx-0">
              Experience cutting-edge facial recognition technology that accurately predicts age and identifies gender in real-time.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <label 
                htmlFor="fileUpload" 
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full font-semibold cursor-pointer hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 text-center"
              >
                Upload Photo
              </label>
              <input
                id="fileUpload"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
              <a 
                href="#how-it-works" 
                className="px-8 py-3 border-2 border-blue-500 text-blue-400 rounded-full font-semibold hover:bg-blue-500/10 transition-colors text-center"
              >
                Learn More
              </a>
            </div>
          </div>
          <div className="flex justify-center">
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-6 w-full max-w-md">
              {image ? (
                <div className="relative">
                  <img
                    ref={imageRef}
                    src={image}
                    alt="Uploaded"
                    crossOrigin="anonymous"
                    onLoad={handleDetect}
                    className="rounded-xl w-full"
                  />
                  <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />
                </div>
              ) : (
                <div className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-gray-700 rounded-xl p-8 text-center">
                  <div className="text-5xl mb-4">📷</div>
                  <p className="text-gray-400">Upload an image to begin detection</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* RESULTS SECTION */}
      {(loading || results || error) && (
        <section className="py-12 bg-gray-900/50">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto bg-gray-800/50 border border-gray-700/50 rounded-2xl p-6">
              {loading && (
                <div className="text-center py-8">
                  <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-300">Analyzing facial features...</p>
                </div>
              )}
              
              {error && (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">⚠️</div>
                  <p className="text-red-400 mb-6">{error}</p>
                  <button 
                    onClick={clearImage}
                    className="px-6 py-2 border border-blue-500 text-blue-400 rounded-full hover:bg-blue-500/10 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              )}
              
              {results && results.length === 0 && !loading && (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">😞</div>
                  <h3 className="text-xl font-semibold mb-2">No Faces Detected</h3>
                  <p className="text-gray-400 mb-6">Please upload a clearer image with a visible face</p>
                  <button 
                    onClick={clearImage}
                    className="px-6 py-2 border border-blue-500 text-blue-400 rounded-full hover:bg-blue-500/10 transition-colors"
                  >
                    Upload Another
                  </button>
                </div>
              )}
              
              {results && results.length > 0 && !loading && (
                <div className="py-4">
                  <h3 className="text-xl font-semibold text-center mb-6 text-blue-400">Detection Results</h3>
                  <div className="space-y-4">
                    {results.map((result, index) => (
                      <div key={index} className="flex items-center gap-4 p-4 bg-gray-700/30 rounded-xl">
                        <div className="text-2xl">👤</div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-blue-400">Person {index + 1}</h4>
                          <div className="flex justify-between mt-2">
                            <span className="text-gray-400">Age:</span>
                            <span className="font-medium">{Math.round(result.age)} years</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">Gender:</span>
                            <span className="font-medium">
                              {result.gender.charAt(0).toUpperCase() + result.gender.slice(1)}
                              <span className="text-cyan-400 text-sm"> ({(result.genderProbability * 100).toFixed(0)}%)</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="text-center mt-8">
                    <button 
                      onClick={clearImage}
                      className="px-6 py-2 border border-blue-500 text-blue-400 rounded-full hover:bg-blue-500/10 transition-colors"
                    >
                      Analyze Another
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* FEATURES SECTION */}
      <section className="py-16 md:py-24 bg-gray-900/30" id="features">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              Powerful Features
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Advanced AI technology for accurate facial analysis
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-6 hover:border-blue-500/30 transition-colors">
              <div className="text-3xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold mb-2">Real-Time Detection</h3>
              <p className="text-gray-400">Instantly analyze faces with our optimized AI algorithms</p>
            </div>
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-6 hover:border-blue-500/30 transition-colors">
              <div className="text-3xl mb-4">🧠</div>
              <h3 className="text-xl font-semibold mb-2">Deep Learning</h3>
              <p className="text-gray-400">Powered by neural networks trained on diverse datasets</p>
            </div>
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-6 hover:border-blue-500/30 transition-colors">
              <div className="text-3xl mb-4">🔒</div>
              <h3 className="text-xl font-semibold mb-2">Privacy First</h3>
              <p className="text-gray-400">All processing happens locally in your browser</p>
            </div>
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-6 hover:border-blue-500/30 transition-colors">
              <div className="text-3xl mb-4">🎯</div>
              <h3 className="text-xl font-semibold mb-2">High Accuracy</h3>
              <p className="text-gray-400">Precision age and gender predictions within seconds</p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-16 md:py-24" id="how-it-works">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              How It Works
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Simple steps to facial analysis
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold text-xl mx-auto mb-6">
                1
              </div>
              <h3 className="text-xl font-semibold mb-3">Upload Image</h3>
              <p className="text-gray-400">Select a photo containing one or more faces</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold text-xl mx-auto mb-6">
                2
              </div>
              <h3 className="text-xl font-semibold mb-3">AI Analysis</h3>
              <p className="text-gray-400">Our system detects faces and extracts features</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold text-xl mx-auto mb-6">
                3
              </div>
              <h3 className="text-xl font-semibold mb-3">Get Results</h3>
              <p className="text-gray-400">Receive instant age and gender predictions</p>
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="py-16 md:py-24 bg-gray-900/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              Why Choose FaceVision?
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Discover the advantages of our AI-powered solution
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-6 text-center">
              <h3 className="text-lg font-semibold mb-3">No Data Storage</h3>
              <p className="text-gray-400">Your photos never leave your device</p>
            </div>
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-6 text-center">
              <h3 className="text-lg font-semibold mb-3">Cross-Platform</h3>
              <p className="text-gray-400">Works on any modern browser</p>
            </div>
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-6 text-center">
              <h3 className="text-lg font-semibold mb-3">Continuous Updates</h3>
              <p className="text-gray-400">Regular model improvements</p>
            </div>
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-6 text-center">
              <h3 className="text-lg font-semibold mb-3">User-Friendly</h3>
              <p className="text-gray-400">Intuitive interface for all skill levels</p>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              User Testimonials
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Hear what our users have to say
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-6">
              <div className="text-yellow-400 text-xl mb-3">★★★★★</div>
              <p className="text-gray-300 mb-4">"Incredible accuracy! Got my age right within 2 years."</p>
              <div className="text-gray-500">- Sarah K.</div>
            </div>
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-6">
              <div className="text-yellow-400 text-xl mb-3">★★★★★</div>
              <p className="text-gray-300 mb-4">"The privacy aspect is a game-changer. Love that my data stays local."</p>
              <div className="text-gray-500">- Michael T.</div>
            </div>
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-6">
              <div className="text-yellow-400 text-xl mb-3">★★★★☆</div>
              <p className="text-gray-300 mb-4">"Fast and reliable. Works great even with group photos."</p>
              <div className="text-gray-500">- Jennifer L.</div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="py-16 md:py-24 bg-gray-900/30" id="about">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                About FaceVision
              </h2>
              <p className="text-gray-400 mb-4">
                FaceVision is an innovative solution that brings cutting-edge facial analysis directly to your browser. Our intelligent system accurately detects faces in images and predicts age and gender characteristics with remarkable precision.
              </p>
              <p className="text-gray-400 mb-6">
                Built with privacy as a fundamental principle, FaceVision processes all images locally on your device. No data is ever transmitted to external servers, ensuring your personal information remains completely secure.
              </p>
              <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-6">
                <h3 className="text-xl font-semibold mb-4 text-blue-400">Key Features</h3>
                <ul className="space-y-3">
                  <li className="flex items-start">
                    <div className="bg-blue-500/10 p-2 rounded-lg mr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-gray-300">Real-time face detection and analysis</span>
                  </li>
                  <li className="flex items-start">
                    <div className="bg-blue-500/10 p-2 rounded-lg mr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-gray-300">Accurate age and gender prediction</span>
                  </li>
                  <li className="flex items-start">
                    <div className="bg-blue-500/10 p-2 rounded-lg mr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-gray-300">Complete privacy - all processing happens locally</span>
                  </li>
                  <li className="flex items-start">
                    <div className="bg-blue-500/10 p-2 rounded-lg mr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-gray-300">User-friendly interface for seamless experience</span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="flex justify-center">
              <div className="relative">
                <div className="absolute -top-6 -right-6 w-32 h-32 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
                <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
                <div className="relative bg-gray-800/50 border border-gray-700/50 rounded-2xl p-8 backdrop-blur-sm">
                  <div className="flex justify-center mb-6">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full blur-md opacity-30"></div>
                      <div className="relative bg-gray-900 border-2 border-gray-700 rounded-full p-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-center text-blue-400 mb-3">How It Works</h3>
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center mr-3">
                        <span className="text-blue-400 font-bold text-sm">1</span>
                      </div>
                      <p className="text-gray-300">Upload your photo with visible face</p>
                    </div>
                    <div className="flex items-center">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center mr-3">
                        <span className="text-blue-400 font-bold text-sm">2</span>
                      </div>
                      <p className="text-gray-300">AI analyzes facial features instantly</p>
                    </div>
                    <div className="flex items-center">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center mr-3">
                        <span className="text-blue-400 font-bold text-sm">3</span>
                      </div>
                      <p className="text-gray-300">Get accurate age and gender predictions</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}