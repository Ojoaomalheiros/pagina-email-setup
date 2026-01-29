export default {
  editor: {
    label: { en: 'Email Setup Page', pt: 'Pagina Configuracao Email' },
    icon: 'fontawesome/solid/envelope',
  },
  properties: {
    // Page Configuration
    titulo: {
      label: { en: 'Page Title', pt: 'Titulo da Pagina' },
      type: 'Text',
      section: 'settings',
      bindable: true,
      defaultValue: 'Configuracao de Email',
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Page title displayed in the header'
      },
      /* wwEditor:end */
    },

    // Identities Collection
    identitiesCollection: {
      label: { en: 'Identities Collection', pt: 'Collection de Identidades' },
      type: 'Array',
      section: 'settings',
      bindable: true,
      defaultValue: [],
      /* wwEditor:start */
      bindingValidation: {
        type: 'array',
        tooltip: 'Collection with email_identities data'
      },
      /* wwEditor:end */
    },

    // Primary Color
    primaryColor: {
      label: { en: 'Primary Color', pt: 'Cor Primaria' },
      type: 'Color',
      section: 'style',
      defaultValue: '#7c3aed',
    },

    // Success Color
    successColor: {
      label: { en: 'Success Color', pt: 'Cor Sucesso' },
      type: 'Color',
      section: 'style',
      defaultValue: '#22c55e',
    },

    // Error Color
    errorColor: {
      label: { en: 'Error Color', pt: 'Cor Erro' },
      type: 'Color',
      section: 'style',
      defaultValue: '#dc2626',
    },

    // Warning Color
    warningColor: {
      label: { en: 'Warning Color', pt: 'Cor Alerta' },
      type: 'Color',
      section: 'style',
      defaultValue: '#f59e0b',
    },
  },
  triggerEvents: [
    {
      name: 'domain-added',
      label: { en: 'On Domain Added', pt: 'Ao Adicionar Dominio' },
      event: { domain: '', identity_id: 0, dns_records: [], success: true, error: '' },
    },
    {
      name: 'domain-verified',
      label: { en: 'On Domain Verified', pt: 'Ao Verificar Dominio' },
      event: { domain: '', identity_id: 0, status: '', success: true, error: '' },
    },
    {
      name: 'domain-removed',
      label: { en: 'On Domain Removed', pt: 'Ao Remover Dominio' },
      event: { domain: '', identity_id: 0, success: true, error: '' },
    },
    {
      name: 'sender-configured',
      label: { en: 'On Sender Configured', pt: 'Ao Configurar Remetente' },
      event: { domain: '', identity_id: 0, from_email: '', from_name: '', reply_to: '', success: true, error: '' },
    },
  ],
}
