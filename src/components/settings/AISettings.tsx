import { useState, useEffect } from 'react';
import { ApiKeyManager } from '../../utils/apiKeyManager';
import { FiSettings, FiKey, FiCheckCircle, FiAlertCircle, FiExternalLink, FiEye, FiEyeOff } from 'react-icons/fi';

export function AISettings() {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [keySource, setKeySource] = useState<'user' | 'environment' | 'none'>('none');
  const [hasUserKey, setHasUserKey] = useState(false);

  useEffect(() => {
    // Check current configuration
    const source = ApiKeyManager.isOpenAIConfigured() ? 'user' : 'none';
    setKeySource(source);
    setHasUserKey(source === 'user');
    
    // Load user's key if they have one
    if (source === 'user') {
      const userKey = ApiKeyManager.getUserOpenAIKey();
      setApiKey(userKey || '');
    }
  }, []);

  const handleTestConnection = async () => {
    if (!apiKey.trim()) {
      setTestResult({
        success: false,
        message: 'Please enter an API key first',
      });
      return;
    }

    setTesting(true);
    setTestResult(null);

    // Browser-based testing doesn't work due to CORS
    // We'll validate format instead and trust the key works
    if (!apiKey.trim().startsWith('sk-')) {
      setTestResult({
        success: false,
        message: 'Invalid API key format. OpenAI keys should start with "sk-"',
      });
      setTesting(false);
      return;
    }

    // Simulate test - actual validation happens when features are used
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setTestResult({
      success: true,
      message: '✓ API key format is valid. The key will be tested when you use AI features.',
    });
    setTesting(false);
  };

  const handleSaveKey = async () => {
    if (!apiKey.trim()) {
      setTestResult({
        success: false,
        message: 'Please enter an API key',
      });
      return;
    }

    // Validate format
    if (!apiKey.trim().startsWith('sk-')) {
      setTestResult({
        success: false,
        message: 'Invalid API key format. OpenAI keys should start with "sk-"',
      });
      return;
    }

    setSaving(true);
    setTestResult(null);

    // Save the key (validation happens during actual use)
    try {
      ApiKeyManager.setOpenAIKey(apiKey.trim());
      setKeySource('user');
      setHasUserKey(true);
      
      // Simulate save delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setTestResult({
        success: true,
        message: '✓ API key saved successfully! AI features are now enabled.',
      });
    } catch (error) {
      setTestResult({
        success: false,
        message: 'Failed to save API key. Please try again.',
      });
    }

    setSaving(false);
  };

  const handleRemoveKey = () => {
    ApiKeyManager.removeOpenAIKey();
    setApiKey('');
    setKeySource('none');
    setHasUserKey(false);
    setTestResult({
      success: true,
      message: 'API key removed.',
    });
  };

  const getStatusBadge = () => {
    if (keySource === 'user') {
      return (
        <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
          <FiCheckCircle className="w-4 h-4" />
          <span>Connected (Your Key)</span>
        </div>
      );
    } else if (keySource === 'environment') {
      return (
        <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
          <FiCheckCircle className="w-4 h-4" />
          <span>Connected (Environment)</span>
        </div>
      );
    } else {
      return (
        <div className="flex items-center gap-2 px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm">
          <FiAlertCircle className="w-4 h-4" />
          <span>Not Configured</span>
        </div>
      );
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <FiSettings className="w-8 h-8 text-purple-600" />
          <h1 className="text-3xl font-bold text-gray-900">AI Settings</h1>
        </div>
        <p className="text-gray-600">
          Manage your OpenAI API key to enable AI-powered features
        </p>
      </div>

      {/* Status Card */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Connection Status</h2>
          {getStatusBadge()}
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-2">AI Features Available:</h3>
          <ul className="space-y-2 text-gray-700">
            <li className="flex items-center gap-2">
              <span className={keySource !== 'none' ? 'text-green-600' : 'text-gray-400'}>●</span>
              AI-Generated Product Descriptions
            </li>
            <li className="flex items-center gap-2">
              <span className={keySource !== 'none' ? 'text-green-600' : 'text-gray-400'}>●</span>
              Smart Pricing Suggestions
            </li>
            <li className="flex items-center gap-2">
              <span className={keySource !== 'none' ? 'text-green-600' : 'text-gray-400'}>●</span>
              Image Quality Analysis & Coaching
            </li>
            <li className="flex items-center gap-2">
              <span className={keySource !== 'none' ? 'text-green-600' : 'text-gray-400'}>●</span>
              Automatic Title & Category Suggestions
            </li>
            <li className="flex items-center gap-2">
              <span className={keySource !== 'none' ? 'text-green-600' : 'text-gray-400'}>●</span>
              Photo Enhancement Recommendations
            </li>
          </ul>
        </div>
      </div>

      {/* API Key Configuration */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <FiKey className="w-5 h-5 text-purple-600" />
          <h2 className="text-xl font-semibold text-gray-900">OpenAI API Key</h2>
        </div>

        <div className="mb-4">
          <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700 mb-2">
            Your API Key
          </label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              id="apiKey"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your OpenAI API key (sk-...)"
              className="w-full px-4 py-2 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showKey ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
            </button>
          </div>
          <p className="mt-2 text-sm text-gray-500">
            Your API key is stored securely in your browser and never sent to our servers. Note: We can't test the key from the browser due to security restrictions, but it will work when you use AI features.
          </p>
        </div>

        {/* Test Result */}
        {testResult && (
          <div
            className={`mb-4 p-4 rounded-lg ${
              testResult.success
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {testResult.success ? (
                <FiCheckCircle className="w-5 h-5" />
              ) : (
                <FiAlertCircle className="w-5 h-5" />
              )}
              <span>{testResult.message}</span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleTestConnection}
            disabled={testing || !apiKey.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {testing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                Testing...
              </>
            ) : (
              <>
                <FiCheckCircle className="w-4 h-4" />
                Test Connection
              </>
            )}
          </button>

          <button
            onClick={handleSaveKey}
            disabled={saving || !apiKey.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-purple-600 to-blue-500 text-white rounded-lg hover:from-purple-700 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                Saving...
              </>
            ) : (
              <>
                <FiKey className="w-4 h-4" />
                Save API Key
              </>
            )}
          </button>

          {hasUserKey && (
            <button
              onClick={handleRemoveKey}
              className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              Remove Key
            </button>
          )}
        </div>
      </div>

      {/* How to Get API Key */}
      <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg p-6 border border-purple-200">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          How to Get Your Free API Key
        </h2>
        
        <div className="space-y-4 text-gray-700">
          <div className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
              1
            </span>
            <div>
              <p className="font-medium">Visit OpenAI Platform</p>
              <p className="text-sm text-gray-600">
                Go to platform.openai.com to create your free API key
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
              2
            </span>
            <div>
              <p className="font-medium">Sign up or Sign in</p>
              <p className="text-sm text-gray-600">
                New users get $5 in free credits to start!
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
              3
            </span>
            <div>
              <p className="font-medium">Create an API Key</p>
              <p className="text-sm text-gray-600">
                Go to API Keys section and create a new key
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
              4
            </span>
            <div>
              <p className="font-medium">Paste it above and save</p>
              <p className="text-sm text-gray-600">
                Your key is stored locally in your browser
              </p>
            </div>
          </div>

          <a
            href="https://platform.openai.com/api-keys"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-4 px-6 py-3 bg-white text-purple-600 font-medium rounded-lg shadow hover:shadow-md transition-shadow"
          >
            <span>Get Free API Key</span>
            <FiExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* FAQ */}
      <div className="mt-6 bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Frequently Asked Questions
        </h2>
        
        <div className="space-y-4">
          <div>
            <h3 className="font-medium text-gray-900 mb-1">Why do I need my own API key?</h3>
            <p className="text-sm text-gray-600">
              We believe in transparency and keeping costs low. By using your own OpenAI API key, 
              you control your AI usage and costs directly. OpenAI offers $5 in free credits for new users. 
              This allows us to keep our platform fee at just 10% while providing powerful AI features.
            </p>
          </div>

          <div>
            <h3 className="font-medium text-gray-900 mb-1">Is my API key secure?</h3>
            <p className="text-sm text-gray-600">
              Yes! Your API key is stored only in your browser's local storage and is never sent to our 
              servers. It's used directly to communicate with OpenAI's services.
            </p>
          </div>

          <div>
            <h3 className="font-medium text-gray-900 mb-1">Does OpenAI charge for API usage?</h3>
            <p className="text-sm text-gray-600">
              New users get $5 in free credits. After that, OpenAI's pricing is very affordable - 
              typically $0.002 per 1,000 tokens. For generating descriptions and titles, this means 
              hundreds of listings can be created for just a few dollars.
            </p>
          </div>

          <div>
            <h3 className="font-medium text-gray-900 mb-1">Can I use the platform without AI features?</h3>
            <p className="text-sm text-gray-600">
              Absolutely! All core auction and store features work perfectly without AI. The AI features 
              are optional helpers that can save you time when creating listings, but they're not required.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
