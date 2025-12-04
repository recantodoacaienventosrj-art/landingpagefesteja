// Tracking utilities para GTM, GA4 e Facebook Pixel

declare global {
  interface Window {
    dataLayer: any[];
    fbq: (...args: any[]) => void;
    gtag: (...args: any[]) => void;
  }
}

// Push evento para dataLayer (GTM)
export function pushEvent(eventName: string, eventData?: Record<string, any>) {
  if (typeof window !== 'undefined' && window.dataLayer) {
    window.dataLayer.push({
      event: eventName,
      ...eventData,
    });
  }
}

// Tracking de clique em botão
export function trackButtonClick(buttonName: string, buttonLocation: string) {
  pushEvent('button_click', {
    button_name: buttonName,
    button_location: buttonLocation,
    timestamp: new Date().toISOString(),
  });
  
  // Facebook Pixel
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('trackCustom', 'ButtonClick', {
      button_name: buttonName,
      button_location: buttonLocation,
    });
  }
}

// Tracking de scroll depth
export function trackScrollDepth(percentage: number) {
  pushEvent('scroll_depth', {
    scroll_percentage: percentage,
    page_path: window.location.pathname,
  });
}

// Tracking de tempo no site
export function trackTimeOnSite(seconds: number) {
  pushEvent('time_on_site', {
    time_seconds: seconds,
    page_path: window.location.pathname,
  });
}

// Tracking de formulário iniciado
export function trackFormStart(formName: string) {
  pushEvent('form_start', {
    form_name: formName,
    timestamp: new Date().toISOString(),
  });
  
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('trackCustom', 'FormStart', { form_name: formName });
  }
}

// Tracking de campo preenchido
export function trackFieldFilled(formName: string, fieldName: string) {
  pushEvent('field_filled', {
    form_name: formName,
    field_name: fieldName,
  });
}

// Tracking de lead capturado (Seção 1)
export function trackLeadCaptured(leadData: {
  nome: string;
  email: string;
  telefone?: string;
  dataEvento?: string;
  numeroConvidados?: string;
  origem?: string;
}) {
  pushEvent('lead_captured', {
    lead_stage: 'stage_1_info',
    lead_source: leadData.origem || 'landing_page',
    has_email: !!leadData.email,
    has_phone: !!leadData.telefone,
    has_event_date: !!leadData.dataEvento,
    has_guests: !!leadData.numeroConvidados,
    guests_count: leadData.numeroConvidados,
  });
  
  // Facebook Pixel - Lead
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'Lead', {
      content_name: 'Formulário Seção 1',
      content_category: 'lead_stage_1',
    });
  }
  
  // Google Analytics
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'generate_lead', {
      currency: 'BRL',
      value: 50, // Valor estimado do lead
    });
  }
}

// Tracking de visita agendada (Seção 2)
export function trackVisitScheduled(visitData: {
  dataVisita: string;
  horario?: string;
  leadId?: string;
}) {
  pushEvent('visit_scheduled', {
    lead_stage: 'stage_2_visit',
    visit_date: visitData.dataVisita,
    visit_time: visitData.horario,
  });
  
  // Facebook Pixel - Schedule
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'Schedule', {
      content_name: 'Visita Agendada',
      content_category: 'lead_stage_2',
    });
  }
  
  // Google Analytics
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'schedule_visit', {
      currency: 'BRL',
      value: 200, // Valor estimado do lead qualificado
    });
  }
}

// Tracking de contrato fechado (Seção 3)
export function trackContractSigned(contractData: {
  valor?: number;
  pacote?: string;
  leadId?: string;
}) {
  const transactionId = `FK-${Date.now()}`;
  
  pushEvent('contract_signed', {
    lead_stage: 'stage_3_contract',
    transaction_id: transactionId,
    value: contractData.valor || 500, // Sinal mínimo
    package: contractData.pacote,
  });
  
  // Facebook Pixel - Purchase
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'Purchase', {
      content_name: 'Contrato Fechado',
      content_category: 'lead_stage_3',
      value: contractData.valor || 500,
      currency: 'BRL',
    });
  }
  
  // Google Analytics - Purchase
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'purchase', {
      transaction_id: transactionId,
      value: contractData.valor || 500,
      currency: 'BRL',
      items: [{
        item_name: contractData.pacote || 'Festa Infantil',
        item_category: 'Buffet',
        price: contractData.valor || 500,
        quantity: 1,
      }],
    });
  }
}

// Tracking de página visualizada
export function trackPageView(pageName: string, pageCategory: string) {
  pushEvent('page_view_custom', {
    page_name: pageName,
    page_category: pageCategory,
    page_path: window.location.pathname,
  });
}

// Tracking de CTA clicado
export function trackCTAClick(ctaName: string, ctaDestination: string) {
  pushEvent('cta_click', {
    cta_name: ctaName,
    cta_destination: ctaDestination,
    page_path: window.location.pathname,
  });
  
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('trackCustom', 'CTAClick', {
      cta_name: ctaName,
      cta_destination: ctaDestination,
    });
  }
}

// Tracking de WhatsApp clicado
export function trackWhatsAppClick(source: string) {
  pushEvent('whatsapp_click', {
    source: source,
    page_path: window.location.pathname,
  });
  
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'Contact', {
      content_name: 'WhatsApp',
      content_category: source,
    });
  }
}

// Google Ads - Conversão no carregamento da página
export function trackGoogleAdsConversion(transactionId?: string) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'conversion', {
      'send_to': 'AW-17062193192/HSoSCM2-iuEaEKjQ8cc_',
      'transaction_id': transactionId || '',
    });
  }
}

// Google Ads - Conversão no clique com callback
export function trackGoogleAdsConversionClick(url?: string, transactionId?: string) {
  if (typeof window !== 'undefined' && window.gtag) {
    const callback = function () {
      if (typeof url !== 'undefined' && url) {
        window.location.href = url;
      }
    };
    window.gtag('event', 'conversion', {
      'send_to': 'AW-17062193192/HSoSCM2-iuEaEKjQ8cc_',
      'transaction_id': transactionId || '',
      'event_callback': callback,
    });
    return false;
  }
  // Fallback se gtag não estiver disponível
  if (url) {
    window.location.href = url;
  }
  return false;
}
