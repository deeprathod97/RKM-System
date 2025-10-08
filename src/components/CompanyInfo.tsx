import React from 'react';
import { Building2, Phone, MapPin, FileText } from 'lucide-react';
import type { CompanyInfo } from '../types';

interface Props {
  companyInfo: CompanyInfo;
}

export default function CompanyInfoComponent({ companyInfo }: Props) {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
        <div className="flex-shrink-0">
          <img 
            src={companyInfo.logo} 
            alt="કંપની લોગો" 
            className="w-24 h-24 rounded-full object-cover border-4 border-blue-100"
            onError={(e) => {
              e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIHZpZXdCb3g9IjAgMCA5NiA5NiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2IiByeD0iNDgiIGZpbGw9IiMzQjgyRjYiLz4KPHRleHQgeD0iNDgiIHk9IjU2IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjAiIGZvbnQtd2VpZ2h0PSJib2xkIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+UktNPC90ZXh0Pgo8L3N2Zz4K';
            }}
          />
        </div>
        
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">{companyInfo.name}</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <Building2 className="w-5 h-5 text-blue-600" />
                <span className="text-gray-700">
                  <strong>માલિકો:</strong> {companyInfo.owners.join(', ')}
                </span>
              </div>
              
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <Building2 className="w-5 h-5 text-blue-600" />
                <span className="text-gray-700">
                  <strong>મેનેજર:</strong> {companyInfo.manager}
                </span>
              </div>
              
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <Phone className="w-5 h-5 text-blue-600" />
                <span className="text-gray-700">
                  <strong>મોબાઇલ:</strong> {companyInfo.mobile}
                </span>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <FileText className="w-5 h-5 text-blue-600" />
                <span className="text-gray-700">
                  <strong>GST નંબર:</strong> {companyInfo.gstNumber}
                </span>
              </div>
              
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <MapPin className="w-5 h-5 text-blue-600" />
                <span className="text-gray-700">
                  <strong>સ્થાન:</strong> {companyInfo.location}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}