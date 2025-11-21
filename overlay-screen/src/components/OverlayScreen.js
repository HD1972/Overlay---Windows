import React, { useEffect, useState, useRef } from "react";
import "./OverlayScreen.css";
// Backend connections disabled
// import wsClient from "../services/webSocket";
import { startStep, getHelpTip, advanceStep, goToPreviousStep, getCurrentStep } from "../services/apiService";
import overlayConfig from "../config/envConfig";

// Ensure overlayConfig is always defined with fallbacks
const config = overlayConfig || {
  api: { url: 'http://localhost:5000', timeout: 10000, autoRetry: true, retryAttempts: 3, retryDelay: 1000 },
  appearance: { opacity: 0.6, bgColor: 'rgba(0, 0, 0, 0.6)', borderColor: 'rgba(255, 255, 255, 0.2)', textColor: '#ffffff', accentColor: '#4A90E2', borderRadius: 12, fontFamily: 'Libre Baskerville, serif' },
  features: { showNavigation: true, showQuestionForm: true, autoScroll: true, showLoading: true },
  content: { defaultHeader: 'Overlay Screen', defaultMessage: 'Ready to start learning!', questionPlaceholder: 'Type your question here...', loadingMessage: 'Loading step information...' },
  behavior: { enableLogging: true },
  messages: { aiMessageBg: 'rgba(255, 255, 255, 0.1)', userMessageBg: '#4A90E2', maxWidth: 80 }
};

const OverlayScreen = () => {
  const [header, setHeader] = useState("Loading...");
  const [allConversations, setAllConversations] = useState({});
  const [currentStepId, setCurrentStepId] = useState(null);
  const [question, setQuestion] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const conversationEndRef = useRef(null);

  const scrollToBottom = () => {
    if (config?.features?.autoScroll) {
      conversationEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (config?.features?.autoScroll) {
      scrollToBottom();
    }
  }, [allConversations, currentStepId]);

  const updateConversation = (stepId, newMessages) => {
    setAllConversations(prev => ({
      ...prev,
      [stepId]: newMessages,
    }));
  };

  useEffect(() => {
    const fetchCurrentStep = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await getCurrentStep();
        const data = response?.data;
        if (data?.status === "success" && data.step_info) {
          const stepId = `${data.lesson_id}-${data.step_order}`;
          setCurrentStepId(stepId);
          setHeader(data.step_info.name || "Current Step");
          if (!allConversations[stepId]) {
            updateConversation(stepId, [{ sender: 'ai', text: data.step_info.description || "Here is the current step." }]);
          }
          setIsLoading(false);
        } else {
          // Try to start a new step
          const startResponse = await startStep();
          const startData = startResponse?.data;
          if (startData?.status === "success") {
            const stepId = `${startData.lesson_id}-${startData.step_order}`;
            setCurrentStepId(stepId);
            setHeader(startData.step_name || "First Step");
            updateConversation(stepId, [{ sender: 'ai', text: startData.step_description || "Welcome to the lesson!" }]);
            setIsLoading(false);
          } else {
            // No step available, show default content
            const defaultStepId = "default-1";
            setCurrentStepId(defaultStepId);
            setHeader(config?.content?.defaultHeader || 'Overlay Screen');
            updateConversation(defaultStepId, [{ sender: 'ai', text: config?.content?.defaultMessage || 'Ready to start learning!' }]);
            setIsLoading(false);
          }
        }
      } catch (error) {
        if (config?.behavior?.enableLogging) {
          console.error("Failed to fetch or initialize step:", error);
        }
        setError("Unable to connect to backend. Make sure the server is running.");
        // Show default content even on error
        const defaultStepId = "default-1";
        setCurrentStepId(defaultStepId);
        setHeader(config?.content?.defaultHeader || 'Overlay Screen');
        const errorMessage = `The overlay is working, but couldn't connect to the backend. Make sure the Flask server is running on ${config?.api?.url || 'http://localhost:5000'}`;
        updateConversation(defaultStepId, [{ sender: 'ai', text: errorMessage }]);
        setIsLoading(false);
      }
    };
    fetchCurrentStep();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleQuestionSubmit = async (e) => {
    e.preventDefault();
    if (question.trim() && !isSubmitting && currentStepId) {
      const currentConversation = allConversations[currentStepId] || [];
      const newConversation = [...currentConversation, { sender: 'user', text: question }];
      updateConversation(currentStepId, newConversation);
      setQuestion("");
      setIsSubmitting(true);
      
      try {
        const response = await getHelpTip(question, newConversation);
        if (response?.data?.status === "success" && response.data.help_tip) {
          updateConversation(currentStepId, [...newConversation, { sender: 'ai', text: response.data.help_tip }]);
        } else {
          updateConversation(currentStepId, [...newConversation, { sender: 'ai', text: "Sorry, I couldn't find an answer. Please try again." }]);
        }
      } catch (error) {
        if (config?.behavior?.enableLogging) {
          console.error("Error getting help tip:", error);
        }
        updateConversation(currentStepId, [...newConversation, { sender: 'ai', text: "An error occurred. Please check the console." }]);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleStepChange = (stepData) => {
    const stepId = `${stepData.lesson_id}-${stepData.step_order}`;
    setCurrentStepId(stepId);
    setHeader(stepData.step_info.name || "Step");
    if (!allConversations[stepId]) {
      updateConversation(stepId, [{ sender: 'ai', text: stepData.step_info.description || "Here are the instructions for this step." }]);
    }
  };

  const handlePrevious = async () => {
    if (isNavigating) return;
    setIsNavigating(true);
    try {
      const response = await goToPreviousStep();
      if (response?.data?.status === "success" && response.data.step_info) {
        handleStepChange(response.data);
      }
    } catch (error) {
      if (config?.behavior?.enableLogging) {
        console.error("Error going to previous step:", error);
      }
    } finally {
      setIsNavigating(false);
    }
  };

  const handleNext = async () => {
    if (isNavigating) return;
    setIsNavigating(true);
    try {
      const response = await advanceStep();
      const data = response?.data;
      if (data?.status === "success" && data.step_info) {
        handleStepChange(data);
      } else if (data?.lesson_completed) {
        const stepId = `${data.lesson_id}-completed`;
        setCurrentStepId(stepId);
        setHeader("Lesson Completed!");
        updateConversation(stepId, [{ sender: 'ai', text: "Congratulations, you have completed the lesson!" }]);
      }
    } catch (error) {
      if (config?.behavior?.enableLogging) {
        console.error("Error advancing to next step:", error);
      }
    } finally {
      setIsNavigating(false);
    }
  };

  const currentConversation = allConversations[currentStepId] || [];

  // Inject CSS variables from config with fallbacks
  const overlayStyle = {
    '--overlay-bg-color': config?.appearance?.bgColor || 'rgba(0, 0, 0, 0.6)',
    '--overlay-border-color': config?.appearance?.borderColor || 'rgba(255, 255, 255, 0.2)',
    '--overlay-text-color': config?.appearance?.textColor || '#ffffff',
    '--overlay-accent-color': config?.appearance?.accentColor || '#4A90E2',
    '--overlay-border-radius': `${config?.appearance?.borderRadius || 12}px`,
    '--overlay-font-family': config?.appearance?.fontFamily || 'Libre Baskerville, serif',
    '--overlay-opacity': config?.appearance?.opacity || 0.6,
    '--ai-message-bg': config?.messages?.aiMessageBg || 'rgba(255, 255, 255, 0.1)',
    '--user-message-bg': config?.messages?.userMessageBg || '#4A90E2',
    '--message-max-width': `${config?.messages?.maxWidth || 80}%`,
  };

  return (
    <div className="overlay-screen" style={overlayStyle}>
      <h1 className="overlay-header">{header}</h1>
      <div className="overlay-body">
        {isLoading && config?.features?.showLoading ? (
          <div className="message ai">
            <p>{config?.content?.loadingMessage || 'Loading step information...'}</p>
          </div>
        ) : error ? (
          <div className="message ai">
            <p style={{ color: '#ff6b6b' }}>{error}</p>
          </div>
        ) : (
          currentConversation.map((message, index) => (
            <div key={index} className={`message ${message.sender}`}>
              <p>{message.text}</p>
            </div>
          ))
        )}
        <div ref={conversationEndRef} />
      </div>
      {config?.features?.showNavigation && (
        <div className="overlay-navigation">
          <button className="overlay-nav-button overlay-nav-prev" onClick={handlePrevious} disabled={isNavigating}>
            <span className="overlay-nav-icon">←</span>
          </button>
          <button className="overlay-nav-button overlay-nav-next" onClick={handleNext} disabled={isNavigating}>
            <span className="overlay-nav-icon">→</span>
          </button>
        </div>
      )}
      {config?.features?.showQuestionForm && (
        <form className="overlay-question-form" onSubmit={handleQuestionSubmit}>
          <input
            type="text"
            className="overlay-question-input"
            placeholder={isSubmitting ? "Getting help..." : (config?.content?.questionPlaceholder || 'Type your question here...')}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={isSubmitting || !currentStepId}
          />
        </form>
      )}
    </div>
  );
};

export default OverlayScreen;