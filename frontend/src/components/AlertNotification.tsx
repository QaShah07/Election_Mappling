import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Alert } from '../types/voting';

interface AlertNotificationProps {
  alert: Alert;
  onDismiss?: () => void;
}

const AlertNotification: React.FC<AlertNotificationProps> = ({ alert, onDismiss }) => {
  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-2">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <AlertTriangle className="h-5 w-5 text-red-400" />
        </div>
        <div className="ml-3 flex-1">
          <h4 className="text-sm font-medium text-red-800">
            Booth {alert.booth_number} Vote Mismatch
          </h4>
          <p className="text-sm text-red-700 mt-1">
            Difference of {Math.abs(alert.difference)} votes between image ({alert.image_votes}) 
            and manual entry ({alert.manual_votes}). Please contact {alert.name} at {alert.contact}.
          </p>
          <p className="text-xs text-red-600 mt-1">
            {new Date(alert.timestamp).toLocaleString()}
          </p>
        </div>
        {onDismiss && (
          <div className="flex-shrink-0 ml-4">
            <button
              onClick={onDismiss}
              className="inline-flex text-red-400 hover:text-red-600 focus:outline-none"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertNotification;