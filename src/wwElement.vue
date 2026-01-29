<template>
  <div class="email-setup-page">
    <!-- Page Header -->
    <div class="page-header">
      <h1 class="page-title">{{ content?.titulo || 'Configuracao de Email' }}</h1>
    </div>

    <!-- Main Content -->
    <div class="content-grid">
      <!-- Loading State -->
      <div v-if="loadingStates.fetchDomains" class="section-card">
        <div class="loading-container">
          <div class="loader"></div>
          <p>Carregando configuracao...</p>
        </div>
      </div>

      <!-- Domain Configured -->
      <div v-else-if="currentIdentity" class="section-card">
        <!-- Domain Header -->
        <div class="domain-header">
          <div class="domain-header-info">
            <div class="domain-header-title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="2" y1="12" x2="22" y2="12"/>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
              </svg>
              <h2>{{ currentIdentity?.domain }}</h2>
            </div>
            <div class="domain-header-meta">
              <span
                class="status-badge"
                :class="getStatusClass(currentIdentity?.status)"
                :style="getStatusStyle(currentIdentity?.status)"
              >
                <span class="status-dot"></span>
                {{ getStatusLabel(currentIdentity?.status) }}
              </span>
              <span v-if="currentIdentity?.verified_at" class="verified-date">
                Verificado em {{ formatDate(currentIdentity.verified_at) }}
              </span>
            </div>
          </div>
          <button
            v-if="currentIdentity?.status !== 'verified'"
            class="btn-primary"
            @click="handleVerifyDomain(currentIdentity)"
            :disabled="loadingStates.verifyDomain === currentIdentity?.id"
          >
            <span v-if="loadingStates.verifyDomain === currentIdentity?.id" class="btn-loader"></span>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="btn-icon">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            {{ loadingStates.verifyDomain === currentIdentity?.id ? 'Verificando...' : 'Verificar DNS' }}
          </button>
        </div>

        <!-- Sender Configuration Section (only for verified domains) -->
        <div v-if="currentIdentity?.status === 'verified'" class="config-section">
          <div class="config-section-header">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
            <h3>Configuracao do Remetente</h3>
          </div>

          <!-- Current Configuration Display -->
          <div v-if="currentIdentity?.default_from_email" class="current-sender">
            <div class="current-sender-label">Configuracao Atual:</div>
            <div class="current-sender-value">
              <strong>{{ currentIdentity?.default_from_name || 'Sem nome' }}</strong>
              &lt;{{ currentIdentity?.default_from_email }}&gt;
              <span v-if="currentIdentity?.reply_to_email" class="reply-to-info">
                (Reply-To: {{ currentIdentity?.reply_to_email }})
              </span>
            </div>
          </div>

          <div class="sender-form">
            <div class="form-group">
              <label class="form-label">Email do Remetente <span class="required">*</span></label>
              <div class="email-input-group">
                <input
                  type="text"
                  class="form-input email-prefix"
                  v-model="senderForm.emailPrefix"
                  placeholder="contato"
                  :disabled="loadingStates.saveSender === currentIdentity?.id"
                />
                <span class="email-domain">@{{ currentIdentity?.domain }}</span>
              </div>
              <span class="form-help">Ex: contato, vendas, noreply, suporte</span>
            </div>

            <div class="form-row-2col">
              <div class="form-group">
                <label class="form-label">Nome do Remetente <span class="required">*</span></label>
                <input
                  type="text"
                  class="form-input"
                  v-model="senderForm.fromName"
                  placeholder="Minha Empresa"
                  :disabled="loadingStates.saveSender === currentIdentity?.id"
                />
              </div>
              <div class="form-group">
                <label class="form-label">Email de Resposta (Reply-To)</label>
                <input
                  type="email"
                  class="form-input"
                  v-model="senderForm.replyTo"
                  placeholder="suporte@empresa.com (opcional)"
                  :disabled="loadingStates.saveSender === currentIdentity?.id"
                />
              </div>
            </div>

            <div class="sender-actions">
              <button
                class="btn-primary"
                @click="handleSaveSender(currentIdentity)"
                :disabled="loadingStates.saveSender === currentIdentity?.id || !isSenderFormValid"
              >
                <span v-if="loadingStates.saveSender === currentIdentity?.id" class="btn-loader"></span>
                {{ loadingStates.saveSender === currentIdentity?.id ? 'Salvando...' : 'Salvar Configuracao' }}
              </button>
            </div>
          </div>
        </div>

        <!-- DNS Records Section -->
        <div class="config-section">
          <div class="config-section-header">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            <h3>Registros DNS</h3>
          </div>
          <p class="config-section-description">
            Adicione esses registros no seu provedor de DNS para verificar o dominio.
          </p>

          <!-- DNS Records -->
          <div v-if="currentDnsRecords?.length > 0" class="dns-records-grid">
            <!-- TXT Records -->
            <div v-if="currentTxtRecords.length > 0" class="dns-group">
              <h4 class="dns-group-title">TXT</h4>
              <div
                v-for="(record, index) in currentTxtRecords"
                :key="'txt-' + index"
                class="dns-record-card"
              >
                <div class="dns-record-field">
                  <span class="dns-record-label">Nome</span>
                  <div class="dns-record-value-wrapper">
                    <code>{{ record?.name }}</code>
                    <button class="btn-copy-small" @click="copyToClipboard(record?.name)" title="Copiar">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                      </svg>
                    </button>
                  </div>
                </div>
                <div class="dns-record-field">
                  <span class="dns-record-label">Valor</span>
                  <div class="dns-record-value-wrapper">
                    <code>{{ record?.value }}</code>
                    <button class="btn-copy-small" @click="copyToClipboard(record?.value)" title="Copiar">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- CNAME Records -->
            <div v-if="currentCnameRecords.length > 0" class="dns-group">
              <h4 class="dns-group-title">CNAME</h4>
              <div
                v-for="(record, index) in currentCnameRecords"
                :key="'cname-' + index"
                class="dns-record-card"
              >
                <div class="dns-record-field">
                  <span class="dns-record-label">Nome</span>
                  <div class="dns-record-value-wrapper">
                    <code>{{ record?.name }}</code>
                    <button class="btn-copy-small" @click="copyToClipboard(record?.name)" title="Copiar">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                      </svg>
                    </button>
                  </div>
                </div>
                <div class="dns-record-field">
                  <span class="dns-record-label">Valor</span>
                  <div class="dns-record-value-wrapper">
                    <code>{{ record?.value }}</code>
                    <button class="btn-copy-small" @click="copyToClipboard(record?.value)" title="Copiar">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- MX Records -->
            <div v-if="currentMxRecords.length > 0" class="dns-group">
              <h4 class="dns-group-title">MX</h4>
              <div
                v-for="(record, index) in currentMxRecords"
                :key="'mx-' + index"
                class="dns-record-card"
              >
                <div class="dns-record-field">
                  <span class="dns-record-label">Nome</span>
                  <div class="dns-record-value-wrapper">
                    <code>{{ record?.name }}</code>
                    <button class="btn-copy-small" @click="copyToClipboard(record?.name)" title="Copiar">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                      </svg>
                    </button>
                  </div>
                </div>
                <div class="dns-record-field">
                  <span class="dns-record-label">Valor</span>
                  <div class="dns-record-value-wrapper">
                    <code>{{ record?.value }}</code>
                    <button class="btn-copy-small" @click="copyToClipboard(record?.value)" title="Copiar">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- No DNS Records -->
          <div v-else class="no-dns-records">
            <p>Nenhum registro DNS encontrado.</p>
          </div>

          <div class="dns-notice">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="16" x2="12" y2="12"/>
              <line x1="12" y1="8" x2="12.01" y2="8"/>
            </svg>
            <span>As alteracoes de DNS podem levar ate 48 horas para propagar.</span>
          </div>
        </div>
      </div>

      <!-- Empty State: No Domain Configured -->
      <div v-else class="section-card">
        <div class="empty-state">
          <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
          </svg>
          <h3>Dominio não configurado</h3>
          <button
            class="btn-primary"
            @click="openAddDomainModal"
            :disabled="loadingStates.addDomain"
          >
            <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Adicionar Dominio
          </button>
        </div>
      </div>
    </div>

    <!-- Success/Error Messages -->
    <div v-if="successMessage" class="message-toast success" :style="{ borderColor: primaryColor }">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
        <polyline points="22 4 12 14.01 9 11.01"/>
      </svg>
      {{ successMessage }}
    </div>

    <div v-if="errorMessage" class="message-toast error" :style="{ borderColor: errorColor }">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <line x1="15" y1="9" x2="9" y2="15"/>
        <line x1="9" y1="9" x2="15" y2="15"/>
      </svg>
      {{ errorMessage }}
    </div>

    <!-- Add Domain Modal -->
    <div class="modal-overlay" v-if="showAddDomainModal" @click.self="closeAddDomainModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Adicionar Dominio</h3>
          <button class="modal-close" @click="closeAddDomainModal">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">Dominio <span class="required">*</span></label>
            <input
              type="text"
              class="form-input"
              v-model="newDomain"
              placeholder="exemplo.com.br"
              :disabled="loadingStates.addDomain"
              @keyup.enter="handleAddDomain"
            />
            <span class="form-help">Digite apenas o dominio, sem http:// ou www</span>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="closeAddDomainModal" :disabled="loadingStates.addDomain">
            Cancelar
          </button>
          <button
            class="btn-primary"
            @click="handleAddDomain"
            :disabled="loadingStates.addDomain || !newDomain?.trim()"
          >
            <span v-if="loadingStates.addDomain" class="btn-loader"></span>
            {{ loadingStates.addDomain ? 'Adicionando...' : 'Adicionar' }}
          </button>
        </div>
      </div>
    </div>

    <!-- DNS Records Modal -->
    <div class="modal-overlay" v-if="showDnsRecordsModal" @click.self="closeDnsRecordsModal">
      <div class="modal-content modal-large">
        <div class="modal-header">
          <div class="modal-header-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
            <h3>Registros de DNS</h3>
          </div>
          <button class="modal-close" @click="closeDnsRecordsModal">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <p class="dns-intro">
            Adicione esses registros de DNS ao seu provedor de dominio para verificar a propriedade do dominio.
          </p>

          <!-- Loading DNS -->
          <div v-if="loadingStates.fetchDns" class="loading-container">
            <div class="loader"></div>
            <p>Carregando DNS records...</p>
          </div>

          <!-- DNS Records Grouped by Type -->
          <div v-else-if="dnsRecords?.length > 0" class="dns-records-grouped">
            <!-- TXT Records -->
            <div v-if="txtRecords.length > 0" class="dns-group">
              <h4 class="dns-group-title">Registros TXT</h4>
              <table class="dns-table">
                <thead>
                  <tr>
                    <th>NOME</th>
                    <th>VALOR</th>
                    <th>PROXY</th>
                    <th>TTL</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(record, index) in txtRecords" :key="'txt-' + index">
                    <td>
                      <div class="dns-cell-value">
                        <span>{{ record?.name }}</span>
                        <button class="btn-copy-inline" @click="copyToClipboard(record?.name)" title="Copiar">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                    <td>
                      <div class="dns-cell-value">
                        <span>{{ record?.value }}</span>
                        <button class="btn-copy-inline" @click="copyToClipboard(record?.value)" title="Copiar">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                    <td>
                      <div class="dns-proxy-badge">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <circle cx="12" cy="12" r="10"/>
                          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
                        </svg>
                        Desativado
                      </div>
                    </td>
                    <td>Auto</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- CNAME Records -->
            <div v-if="cnameRecords.length > 0" class="dns-group">
              <h4 class="dns-group-title">Registros CNAME</h4>
              <table class="dns-table">
                <thead>
                  <tr>
                    <th>NOME</th>
                    <th>VALOR</th>
                    <th>PROXY</th>
                    <th>TTL</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(record, index) in cnameRecords" :key="'cname-' + index">
                    <td>
                      <div class="dns-cell-value">
                        <span>{{ record?.name }}</span>
                        <button class="btn-copy-inline" @click="copyToClipboard(record?.name)" title="Copiar">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                    <td>
                      <div class="dns-cell-value">
                        <span>{{ record?.value }}</span>
                        <button class="btn-copy-inline" @click="copyToClipboard(record?.value)" title="Copiar">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                    <td>
                      <div class="dns-proxy-badge">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <circle cx="12" cy="12" r="10"/>
                          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
                        </svg>
                        Desativado
                      </div>
                    </td>
                    <td>Auto</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- MX Records -->
            <div v-if="mxRecords.length > 0" class="dns-group">
              <h4 class="dns-group-title">Registros MX</h4>
              <table class="dns-table">
                <thead>
                  <tr>
                    <th>NOME</th>
                    <th>VALOR</th>
                    <th>PROXY</th>
                    <th>TTL</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(record, index) in mxRecords" :key="'mx-' + index">
                    <td>
                      <div class="dns-cell-value">
                        <span>{{ record?.name }}</span>
                        <button class="btn-copy-inline" @click="copyToClipboard(record?.name)" title="Copiar">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                    <td>
                      <div class="dns-cell-value">
                        <span>{{ record?.value }}</span>
                        <button class="btn-copy-inline" @click="copyToClipboard(record?.value)" title="Copiar">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                    <td>
                      <div class="dns-proxy-badge">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <circle cx="12" cy="12" r="10"/>
                          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
                        </svg>
                        Desativado
                      </div>
                    </td>
                    <td>Auto</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- No Records -->
          <div v-else class="empty-dns">
            <p>Nenhum registro DNS encontrado para este dominio.</p>
          </div>

          <div class="dns-notice">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="16" x2="12" y2="12"/>
              <line x1="12" y1="8" x2="12.01" y2="8"/>
            </svg>
            <p>As alteracoes de DNS podem levar ate 48 horas para propagar. Apos adicionar os registros, clique em "Verificar" para checar o status.</p>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="closeDnsRecordsModal">
            Fechar
          </button>
          <button
            class="btn-primary"
            @click="handleVerifyDomain(selectedIdentity)"
            :disabled="loadingStates.verifyDomain === selectedIdentity?.id"
          >
            <span v-if="loadingStates.verifyDomain === selectedIdentity?.id" class="btn-loader"></span>
            {{ loadingStates.verifyDomain === selectedIdentity?.id ? 'Verificando...' : 'Verificar Agora' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Copy Feedback -->
    <div v-if="showCopyFeedback" class="copy-feedback">
      Copiado!
    </div>
  </div>
</template>

<script>
import { ref, computed, watch, onMounted } from 'vue'

export default {
  props: {
    uid: { type: String, required: true },
    content: { type: Object, required: true },
    /* wwEditor:start */
    wwEditorState: { type: Object, required: true },
    /* wwEditor:end */
  },
  emits: ['trigger-event'],
  setup(props, { emit }) {
    // ============================================
    // LOADING STATES
    // ============================================
    const loadingStates = ref({
      fetchDomains: false,
      addDomain: false,
      verifyDomain: null,
      fetchDns: null,
      saveSender: null,
    })

    // ============================================
    // UI STATE
    // ============================================
    const showAddDomainModal = ref(false)
    const showDnsRecordsModal = ref(false)
    const showCopyFeedback = ref(false)
    const newDomain = ref('')
    const selectedIdentity = ref(null)
    const dnsRecords = ref([])
    const successMessage = ref('')
    const errorMessage = ref('')
    const expandedDomain = ref(null)
    const senderForm = ref({
      emailPrefix: '',
      fromName: '',
      replyTo: '',
    })

    // ============================================
    // COMPUTED COLORS
    // ============================================
    const primaryColor = computed(() => props.content?.primaryColor || '#7c3aed')
    const successColor = computed(() => props.content?.successColor || '#22c55e')
    const errorColor = computed(() => props.content?.errorColor || '#dc2626')
    const warningColor = computed(() => props.content?.warningColor || '#f59e0b')

    // ============================================
    // COMPUTED DATA
    // ============================================
    const identities = computed(() => {
      const collection = props.content?.identitiesCollection
      if (Array.isArray(collection)) return collection
      if (collection?.data && Array.isArray(collection.data)) return collection.data
      return []
    })

    // Single domain per company - get first identity
    const currentIdentity = computed(() => {
      return identities.value?.[0] || null
    })

    // DNS records for current identity
    const currentDnsRecords = computed(() => {
      return currentIdentity.value?.dns_records || []
    })

    const currentTxtRecords = computed(() => {
      return currentDnsRecords.value.filter(r => r?.type?.toUpperCase() === 'TXT')
    })

    const currentCnameRecords = computed(() => {
      return currentDnsRecords.value.filter(r => r?.type?.toUpperCase() === 'CNAME')
    })

    const currentMxRecords = computed(() => {
      return currentDnsRecords.value.filter(r => r?.type?.toUpperCase() === 'MX')
    })

    const isSenderFormValid = computed(() => {
      return senderForm.value.emailPrefix?.trim() && senderForm.value.fromName?.trim()
    })

    // DNS Records grouped by type (legacy - keep for compatibility)
    const txtRecords = computed(() => {
      return dnsRecords.value.filter(r => r?.type?.toUpperCase() === 'TXT')
    })

    const cnameRecords = computed(() => {
      return dnsRecords.value.filter(r => r?.type?.toUpperCase() === 'CNAME')
    })

    const mxRecords = computed(() => {
      return dnsRecords.value.filter(r => r?.type?.toUpperCase() === 'MX')
    })

    // ============================================
    // SUPABASE CLIENTS
    // ============================================
    const getSupabaseClient = () => {
      const client = wwLib.wwPlugins?.supabaseAuth?.publicInstance
      if (!client) throw new Error('Supabase client nao encontrado')
      return client
    }

    const getSupabaseInstance = () => {
      const instance = wwLib.wwPlugins?.supabase?.instance
      if (!instance) throw new Error('Supabase instance nao encontrada')
      return instance
    }

    // ============================================
    // STATUS HELPERS
    // ============================================
    const getStatusClass = (status) => {
      switch (status) {
        case 'verified':
          return 'status-verified'
        case 'pending':
          return 'status-pending'
        case 'failed':
          return 'status-failed'
        default:
          return 'status-pending'
      }
    }

    const getStatusStyle = (status) => {
      switch (status) {
        case 'verified':
          return { '--status-color': successColor.value }
        case 'pending':
          return { '--status-color': warningColor.value }
        case 'failed':
          return { '--status-color': errorColor.value }
        default:
          return { '--status-color': warningColor.value }
      }
    }

    const getStatusLabel = (status) => {
      switch (status) {
        case 'verified':
          return 'Verificado'
        case 'pending':
          return 'Pendente'
        case 'failed':
          return 'Falhou'
        default:
          return 'Pendente'
      }
    }

    const formatDate = (dateString) => {
      if (!dateString) return '-'
      try {
        const date = new Date(dateString)
        return date.toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        })
      } catch {
        return dateString
      }
    }

    // ============================================
    // MODAL HANDLERS
    // ============================================
    const openAddDomainModal = () => {
      newDomain.value = ''
      showAddDomainModal.value = true
    }

    const closeAddDomainModal = () => {
      showAddDomainModal.value = false
      newDomain.value = ''
    }

    const openDnsRecordsModal = async (identity) => {
      selectedIdentity.value = identity
      showDnsRecordsModal.value = true

      // Fetch DNS records
      await fetchDnsRecords(identity)
    }

    const closeDnsRecordsModal = () => {
      showDnsRecordsModal.value = false
      selectedIdentity.value = null
      dnsRecords.value = []
    }

    // ============================================
    // DOMAIN EXPAND/COLLAPSE
    // ============================================
    const toggleDomainExpand = async (identity) => {
      if (expandedDomain.value === identity?.id) {
        // Close
        expandedDomain.value = null
        resetSenderForm()
      } else {
        // Open and populate form with existing values
        expandedDomain.value = identity?.id
        populateSenderForm(identity)

        // Fetch DNS records if not already loaded
        if (!identity?.dns_records || identity.dns_records.length === 0) {
          await fetchDnsRecords(identity)
        }
      }
    }

    // Get DNS records for a specific identity
    const getDnsRecordsForIdentity = (identity) => {
      return identity?.dns_records || []
    }

    const getTxtRecordsForIdentity = (identity) => {
      const records = getDnsRecordsForIdentity(identity)
      return records.filter(r => r?.type?.toUpperCase() === 'TXT')
    }

    const getCnameRecordsForIdentity = (identity) => {
      const records = getDnsRecordsForIdentity(identity)
      return records.filter(r => r?.type?.toUpperCase() === 'CNAME')
    }

    const getMxRecordsForIdentity = (identity) => {
      const records = getDnsRecordsForIdentity(identity)
      return records.filter(r => r?.type?.toUpperCase() === 'MX')
    }

    // ============================================
    // SENDER CONFIGURATION
    // ============================================
    const toggleSenderConfig = (identity) => {
      if (expandedDomain.value === identity?.id) {
        // Close
        expandedDomain.value = null
        resetSenderForm()
      } else {
        // Open and populate form with existing values
        expandedDomain.value = identity?.id
        populateSenderForm(identity)
      }
    }

    const populateSenderForm = (identity) => {
      if (identity?.default_from_email) {
        // Extract prefix from email (part before @)
        const emailParts = identity.default_from_email.split('@')
        senderForm.value.emailPrefix = emailParts[0] || ''
      } else {
        senderForm.value.emailPrefix = ''
      }
      senderForm.value.fromName = identity?.default_from_name || ''
      senderForm.value.replyTo = identity?.reply_to_email || ''
    }

    const resetSenderForm = () => {
      senderForm.value = {
        emailPrefix: '',
        fromName: '',
        replyTo: '',
      }
    }

    const cancelSenderConfig = () => {
      expandedDomain.value = null
      resetSenderForm()
    }

    const handleSaveSender = async (identity) => {
      if (!identity?.id || !isSenderFormValid.value) return

      loadingStates.value.saveSender = identity.id
      errorMessage.value = ''

      try {
        const supabase = getSupabaseInstance()
        const fullEmail = `${senderForm.value.emailPrefix.trim()}@${identity.domain}`

        /* wwEditor:start */
        console.log('[EmailSetup] Saving sender config:', {
          identity_id: identity.id,
          from_email: fullEmail,
          from_name: senderForm.value.fromName,
          reply_to: senderForm.value.replyTo
        })
        /* wwEditor:end */

        const { data, error } = await supabase
          .from('email_identities')
          .update({
            default_from_email: fullEmail,
            default_from_name: senderForm.value.fromName.trim(),
            reply_to_email: senderForm.value.replyTo?.trim() || null,
            updated_at: new Date().toISOString()
          })
          .eq('id', identity.id)
          .select()
          .single()

        if (error) throw error

        /* wwEditor:start */
        console.log('[EmailSetup] Sender config saved:', data)
        /* wwEditor:end */

        showSuccess('Configuracao do remetente salva com sucesso!')

        // Emit event for collection refresh
        emit('trigger-event', {
          name: 'sender-configured',
          event: {
            domain: identity.domain,
            identity_id: identity.id,
            from_email: fullEmail,
            from_name: senderForm.value.fromName.trim(),
            reply_to: senderForm.value.replyTo?.trim() || null,
            success: true,
            error: ''
          }
        })

        // Close the expanded section
        expandedDomain.value = null
        resetSenderForm()

      } catch (err) {
        /* wwEditor:start */
        console.error('[EmailSetup] Save sender error:', err)
        /* wwEditor:end */
        showError(err?.message || 'Erro ao salvar configuracao do remetente')

        emit('trigger-event', {
          name: 'sender-configured',
          event: {
            domain: identity.domain,
            identity_id: identity.id,
            from_email: null,
            from_name: null,
            reply_to: null,
            success: false,
            error: err?.message || 'Erro ao salvar'
          }
        })
      } finally {
        loadingStates.value.saveSender = null
      }
    }

    // ============================================
    // MESSAGE HELPERS
    // ============================================
    const showSuccess = (message) => {
      successMessage.value = message
      setTimeout(() => {
        successMessage.value = ''
      }, 4000)
    }

    const showError = (message) => {
      errorMessage.value = message
      setTimeout(() => {
        errorMessage.value = ''
      }, 5000)
    }

    // ============================================
    // COPY TO CLIPBOARD
    // ============================================
    const copyToClipboard = async (text) => {
      try {
        const frontWindow = wwLib.getFrontWindow()
        if (frontWindow?.navigator?.clipboard) {
          await frontWindow.navigator.clipboard.writeText(text)
        } else {
          // Fallback for older browsers
          const frontDoc = wwLib.getFrontDocument()
          const textArea = frontDoc.createElement('textarea')
          textArea.value = text
          textArea.style.position = 'fixed'
          textArea.style.left = '-999999px'
          frontDoc.body.appendChild(textArea)
          textArea.select()
          frontDoc.execCommand('copy')
          frontDoc.body.removeChild(textArea)
        }

        showCopyFeedback.value = true
        setTimeout(() => {
          showCopyFeedback.value = false
        }, 2000)
      } catch (err) {
        /* wwEditor:start */
        console.error('[EmailSetup] Copy error:', err)
        /* wwEditor:end */
        showError('Erro ao copiar para area de transferencia')
      }
    }

    // ============================================
    // ADD DOMAIN
    // ============================================
    const handleAddDomain = async () => {
      if (!newDomain.value?.trim()) return

      loadingStates.value.addDomain = true
      errorMessage.value = ''

      try {
        const client = getSupabaseClient()
        const domain = newDomain.value.trim().toLowerCase()

        /* wwEditor:start */
        console.log('[EmailSetup] Adding domain:', domain)
        /* wwEditor:end */

        const { data, error } = await client.functions.invoke('ses-setup-domain', {
          body: { domain, empresa_id: 1001 }
        })

        if (error) throw error

        /* wwEditor:start */
        console.log('[EmailSetup] Domain added response:', data)
        /* wwEditor:end */

        // Close modal
        closeAddDomainModal()

        // Show success message - collection will be refreshed by the workflow triggered by the event
        showSuccess('Dominio adicionado! Expanda para ver os registros DNS.')

        // Emit event
        emit('trigger-event', {
          name: 'domain-added',
          event: {
            domain,
            identity_id: data?.identity_id,
            dns_records: data?.dns_records || [],
            success: true,
            error: ''
          }
        })

      } catch (err) {
        /* wwEditor:start */
        console.error('[EmailSetup] Add domain error:', err)
        /* wwEditor:end */
        showError(err?.message || 'Erro ao adicionar dominio')

        emit('trigger-event', {
          name: 'domain-added',
          event: {
            domain: newDomain.value,
            identity_id: null,
            dns_records: [],
            success: false,
            error: err?.message || 'Erro ao adicionar dominio'
          }
        })
      } finally {
        loadingStates.value.addDomain = false
      }
    }

    // ============================================
    // FETCH DNS RECORDS
    // ============================================
    const fetchDnsRecords = async (identity) => {
      if (!identity?.id) return

      loadingStates.value.fetchDns = identity.id
      dnsRecords.value = []

      try {
        // First check if we have DNS records in the identity object
        if (identity?.dns_records && Array.isArray(identity.dns_records)) {
          dnsRecords.value = identity.dns_records
          return
        }

        const client = getSupabaseClient()

        const { data, error } = await client.functions.invoke('ses-get-dns-records', {
          body: { identity_id: identity.id }
        })

        if (error) throw error

        /* wwEditor:start */
        console.log('[EmailSetup] DNS records response:', data)
        /* wwEditor:end */

        dnsRecords.value = data?.dns_records || []

      } catch (err) {
        /* wwEditor:start */
        console.error('[EmailSetup] Fetch DNS error:', err)
        /* wwEditor:end */
        showError('Erro ao carregar registros DNS')
      } finally {
        loadingStates.value.fetchDns = null
      }
    }

    // ============================================
    // VERIFY DOMAIN
    // ============================================
    const handleVerifyDomain = async (identity) => {
      if (!identity?.id) return

      loadingStates.value.verifyDomain = identity.id
      errorMessage.value = ''

      try {
        const client = getSupabaseClient()

        /* wwEditor:start */
        console.log('[EmailSetup] Verifying domain:', identity.domain)
        /* wwEditor:end */

        const { data, error } = await client.functions.invoke('ses-verify-domain', {
          body: { identity_id: identity.id }
        })

        if (error) throw error

        /* wwEditor:start */
        console.log('[EmailSetup] Verify response:', data)
        /* wwEditor:end */

        if (data?.status === 'verified') {
          showSuccess('Dominio verificado com sucesso!')
        } else if (data?.status === 'pending') {
          showSuccess('Verificacao ainda em andamento. Os registros DNS podem levar ate 48h para propagar.')
        } else {
          showError('Verificacao falhou. Verifique se os registros DNS estao corretos.')
        }

        // Emit event
        emit('trigger-event', {
          name: 'domain-verified',
          event: {
            domain: identity.domain,
            identity_id: identity.id,
            status: data?.status || 'unknown',
            success: true,
            error: ''
          }
        })

      } catch (err) {
        /* wwEditor:start */
        console.error('[EmailSetup] Verify domain error:', err)
        /* wwEditor:end */
        showError(err?.message || 'Erro ao verificar dominio')

        emit('trigger-event', {
          name: 'domain-verified',
          event: {
            domain: identity.domain,
            identity_id: identity.id,
            status: 'error',
            success: false,
            error: err?.message || 'Erro ao verificar dominio'
          }
        })
      } finally {
        loadingStates.value.verifyDomain = null
      }
    }

    // ============================================
    // LIFECYCLE & WATCHERS
    // ============================================
    onMounted(() => {
      /* wwEditor:start */
      console.log('[EmailSetup] Component mounted')
      console.log('[EmailSetup] Identities:', identities.value)
      /* wwEditor:end */

      // Populate sender form if identity exists
      if (currentIdentity.value) {
        populateSenderForm(currentIdentity.value)
      }
    })

    // Watch for identity changes to update form
    watch(currentIdentity, (newIdentity) => {
      if (newIdentity) {
        populateSenderForm(newIdentity)
      } else {
        resetSenderForm()
      }
    })

    // ============================================
    // RETURN
    // ============================================
    return {
      // State
      loadingStates,
      showAddDomainModal,
      showDnsRecordsModal,
      showCopyFeedback,
      newDomain,
      selectedIdentity,
      dnsRecords,
      successMessage,
      errorMessage,
      expandedDomain,
      senderForm,

      // Computed
      primaryColor,
      successColor,
      errorColor,
      warningColor,
      identities,
      currentIdentity,
      currentDnsRecords,
      currentTxtRecords,
      currentCnameRecords,
      currentMxRecords,
      isSenderFormValid,
      txtRecords,
      cnameRecords,
      mxRecords,

      // Methods
      getStatusClass,
      getStatusStyle,
      getStatusLabel,
      formatDate,
      openAddDomainModal,
      closeAddDomainModal,
      openDnsRecordsModal,
      closeDnsRecordsModal,
      copyToClipboard,
      handleAddDomain,
      handleVerifyDomain,
      toggleSenderConfig,
      cancelSenderConfig,
      handleSaveSender,
      toggleDomainExpand,
      getDnsRecordsForIdentity,
      getTxtRecordsForIdentity,
      getCnameRecordsForIdentity,
      getMxRecordsForIdentity,
    }
  }
}
</script>

<style lang="scss" scoped>
* {
  box-sizing: border-box;
}

.email-setup-page {
  background-color: transparent;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  margin: 0;
  padding: 0;
  width: 100%;
  min-width: 100%;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  overflow: visible;
  position: relative;
}

// Page Header
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0;
  margin-bottom: 24px;
}

.page-title {
  margin: 0;
  font-family: 'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  font-size: 24px;
  font-weight: 600;
  color: #1A1A1A;
}

// Content Grid
.content-grid {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

// Section Card
.section-card {
  background: #ffffff;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
  gap: 16px;
}

.section-title {
  margin: 0 0 4px 0;
  font-size: 18px;
  font-weight: 600;
  color: #1A1A1A;
}

.section-subtitle {
  margin: 0;
  font-size: 14px;
  color: #6b7280;
}

// Buttons
.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 16px;
  background: #7c3aed;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;

  &:hover:not(:disabled) {
    background: #6d28d9;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .btn-icon {
    width: 16px;
    height: 16px;
  }
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 16px;
  background: #ffffff;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;

  &:hover:not(:disabled) {
    background: #f9fafb;
    border-color: #9ca3af;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.btn-icon-action {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  background: transparent;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;

  svg {
    width: 16px;
    height: 16px;
    color: #6b7280;
  }

  &:hover:not(:disabled) {
    background: #f3f4f6;
    border-color: #d1d5db;

    svg {
      color: #374151;
    }
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.btn-copy {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;

  svg {
    width: 14px;
    height: 14px;
    color: #6b7280;
  }

  &:hover {
    background: #f3f4f6;

    svg {
      color: #7c3aed;
    }
  }
}

.btn-save {
  width: 100%;
  margin-top: 24px;
  padding: 12px 20px;
}

.btn-empty {
  margin-top: 12px;
}

// Loaders
.loader {
  width: 24px;
  height: 24px;
  border: 2px solid #e5e7eb;
  border-top-color: #7c3aed;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.btn-loader {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.btn-loader-small {
  width: 14px;
  height: 14px;
  border: 2px solid #e5e7eb;
  border-top-color: #7c3aed;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  gap: 12px;

  p {
    margin: 0;
    font-size: 14px;
    color: #6b7280;
  }
}

// Domain Header
.domain-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding-bottom: 20px;
  margin-bottom: 24px;
  border-bottom: 1px solid #e5e7eb;
  gap: 16px;

  @media (max-width: 600px) {
    flex-direction: column;
  }
}

.domain-header-info {
  flex: 1;
  min-width: 0;
}

.domain-header-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;

  svg {
    width: 24px;
    height: 24px;
    color: #7c3aed;
    flex-shrink: 0;
  }

  h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #1A1A1A;
  }
}

.domain-header-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding-left: 36px;
}

.verified-date {
  font-size: 13px;
  color: #6b7280;
}

// Config Section
.config-section {
  padding: 20px 0;
  border-bottom: 1px solid #e5e7eb;

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
}

.config-section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;

  svg {
    width: 20px;
    height: 20px;
    color: #7c3aed;
  }

  h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: #1A1A1A;
  }
}

.config-section-description {
  margin: 0 0 16px 0;
  font-size: 14px;
  color: #6b7280;
}

.btn-active {
  background: #7c3aed !important;
  border-color: #7c3aed !important;

  svg {
    color: #ffffff !important;
  }
}

.icon-rotated {
  transform: rotate(180deg);
  transition: transform 0.2s ease;
}

// Domain Expanded Content
.domain-expanded-content {
  border-top: 1px solid #e5e7eb;
  background: #ffffff;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.expanded-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.expanded-section-header {
  display: flex;
  align-items: center;
  gap: 10px;

  svg {
    width: 18px;
    height: 18px;
    color: #7c3aed;
  }

  h4 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    color: #1A1A1A;
  }
}

.expanded-section-description {
  margin: 0;
  font-size: 13px;
  color: #6b7280;
}

// Inline DNS Records
.dns-records-inline {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dns-group-inline {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dns-group-title-inline {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: #7c3aed;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.dns-records-table-inline {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dns-record-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 12px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 6px;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
}

.dns-record-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.dns-record-label {
  font-size: 11px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
}

.dns-record-value-wrapper {
  display: flex;
  align-items: flex-start;
  gap: 6px;

  code {
    flex: 1;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 12px;
    color: #1A1A1A;
    word-break: break-all;
    background: #ffffff;
    padding: 6px 8px;
    border-radius: 4px;
    border: 1px solid #e5e7eb;
  }
}

.btn-copy-small {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;

  svg {
    width: 14px;
    height: 14px;
    color: #6b7280;
  }

  &:hover {
    background: #f3f4f6;
    border-color: #7c3aed;

    svg {
      color: #7c3aed;
    }
  }
}

.no-dns-records {
  padding: 16px;
  background: #f9fafb;
  border-radius: 6px;
  text-align: center;

  p {
    margin: 0;
    font-size: 13px;
    color: #6b7280;
  }
}

.dns-notice-inline {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #fef3c7;
  border-radius: 6px;
  border: 1px solid #fcd34d;

  svg {
    width: 16px;
    height: 16px;
    color: #92400e;
    flex-shrink: 0;
  }

  span {
    font-size: 12px;
    color: #92400e;
  }
}

.loading-container-small {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px;

  span {
    font-size: 13px;
    color: #6b7280;
  }
}

.loader-small {
  width: 18px;
  height: 18px;
  border: 2px solid #e5e7eb;
  border-top-color: #7c3aed;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.form-row-2col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
}

// Sender Configuration
.sender-config {
  padding: 0 16px 16px 16px;
  border-top: 1px solid #e5e7eb;
  background: #ffffff;
}

.sender-config-header {
  padding: 16px 0 12px 0;

  h4 {
    margin: 0 0 4px 0;
    font-size: 15px;
    font-weight: 600;
    color: #1A1A1A;
  }

  p {
    margin: 0;
    font-size: 13px;
    color: #6b7280;
  }
}

.sender-config-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-row {
  display: flex;
  gap: 16px;

  @media (max-width: 600px) {
    flex-direction: column;
  }
}

.form-group-flex {
  flex: 1;
}

.email-input-group {
  display: flex;
  align-items: center;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  overflow: hidden;
  background: #ffffff;
  transition: all 0.15s;

  &:focus-within {
    border-color: #7c3aed;
    box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
  }

  .email-prefix {
    flex: 1;
    border: none;
    border-radius: 0;
    padding: 10px 0 10px 12px;

    &:focus {
      outline: none;
      box-shadow: none;
    }
  }

  .email-domain {
    padding: 10px 12px 10px 0;
    font-size: 14px;
    color: #6b7280;
    background: #f9fafb;
    border-left: 1px solid #e5e7eb;
    padding-left: 12px;
    white-space: nowrap;
  }
}

.sender-config-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 8px;
}

.current-sender {
  margin-top: 16px;
  padding: 12px;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 6px;
}

.current-sender-label {
  font-size: 11px;
  font-weight: 500;
  color: #166534;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.current-sender-value {
  font-size: 14px;
  color: #166534;

  strong {
    font-weight: 600;
  }

  .reply-to-info {
    display: block;
    font-size: 12px;
    color: #15803d;
    margin-top: 4px;
  }
}

// Status Badge
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--status-color);
  }

  &.status-verified {
    background: #dcfce7;
    color: #166534;
  }

  &.status-pending {
    background: #fef3c7;
    color: #92400e;
  }

  &.status-failed {
    background: #fee2e2;
    color: #991b1b;
  }
}

// Empty State
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;

  .empty-state-icon {
    width: 56px;
    height: 56px;
    color: #d1d5db;
    margin-bottom: 16px;
  }

  h3 {
    margin: 0 0 20px 0;
    font-size: 18px;
    font-weight: 600;
    color: #374151;
  }
}

// DNS Records Grid
.dns-records-grid {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.dns-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dns-group-title {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: #7c3aed;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.dns-record-card {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 12px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.dns-record-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.dns-record-label {
  font-size: 11px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.dns-record-value-wrapper {
  display: flex;
  align-items: flex-start;
  gap: 8px;

  code {
    flex: 1;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 12px;
    color: #1A1A1A;
    word-break: break-all;
    background: #ffffff;
    padding: 8px 10px;
    border-radius: 4px;
    border: 1px solid #e5e7eb;
    line-height: 1.4;
  }
}

.btn-copy-small {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;

  svg {
    width: 14px;
    height: 14px;
    color: #6b7280;
  }

  &:hover {
    background: #f3f4f6;
    border-color: #7c3aed;

    svg {
      color: #7c3aed;
    }
  }
}

.no-dns-records {
  padding: 24px;
  background: #f9fafb;
  border-radius: 8px;
  text-align: center;

  p {
    margin: 0;
    font-size: 14px;
    color: #6b7280;
  }
}

.dns-notice {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  padding: 12px 14px;
  background: #fef3c7;
  border-radius: 8px;
  border: 1px solid #fcd34d;

  svg {
    width: 18px;
    height: 18px;
    color: #92400e;
    flex-shrink: 0;
  }

  span {
    font-size: 13px;
    color: #92400e;
  }
}

// Sender Form
.sender-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 16px;
}

.sender-actions {
  display: flex;
  justify-content: flex-start;
  padding-top: 8px;
}

// Configuration Form
.config-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.config-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;

  &:last-of-type {
    border-bottom: none;
  }

  &.config-item-input {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}

.config-label {
  flex: 1;
}

.label-text {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 2px;
}

.label-help {
  display: block;
  font-size: 12px;
  color: #9ca3af;
}

.config-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  color: #1A1A1A;
  background: #ffffff;

  &:focus {
    outline: none;
    border-color: #7c3aed;
    box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
  }

  &:disabled {
    background: #f3f4f6;
    color: #9ca3af;
    cursor: not-allowed;
  }
}

// Toggle Switch
.toggle-switch {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  flex-shrink: 0;

  input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .toggle-slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #d1d5db;
    transition: 0.3s;
    border-radius: 24px;

    &::before {
      position: absolute;
      content: "";
      height: 18px;
      width: 18px;
      left: 3px;
      bottom: 3px;
      background-color: white;
      transition: 0.3s;
      border-radius: 50%;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
    }
  }

  input:checked + .toggle-slider {
    background-color: #7c3aed;
  }

  input:checked + .toggle-slider::before {
    transform: translateX(20px);
  }

  input:disabled + .toggle-slider {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

// Usage Stats
.usage-stats {
  display: flex;
  gap: 24px;
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
  margin-top: 8px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 12px;
  color: #6b7280;
}

.stat-value {
  font-size: 18px;
  font-weight: 600;
  color: #1A1A1A;
}

// Messages
.message-toast {
  position: fixed;
  bottom: 24px;
  right: 24px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-left: 4px solid;
  z-index: 3000;
  animation: slideIn 0.3s ease;

  svg {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
  }

  &.success {
    svg {
      color: #22c55e;
    }
  }

  &.error {
    svg {
      color: #dc2626;
    }
  }
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

// Copy Feedback
.copy-feedback {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  padding: 10px 20px;
  background: #1A1A1A;
  color: #ffffff;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  z-index: 3001;
  animation: fadeInUp 0.3s ease;
}

@keyframes fadeInUp {
  from {
    transform: translateX(-50%) translateY(10px);
    opacity: 0;
  }
  to {
    transform: translateX(-50%) translateY(0);
    opacity: 1;
  }
}

// Modal
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 440px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);

  &.modal-large {
    max-width: 600px;
  }
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;

  h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: #1A1A1A;
  }

  .modal-header-title {
    display: flex;
    align-items: center;
    gap: 10px;

    svg {
      width: 20px;
      height: 20px;
      color: #6b7280;
    }
  }
}

.modal-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.15s;

  svg {
    width: 18px;
    height: 18px;
    color: #9ca3af;
  }

  &:hover {
    background: #f3f4f6;
  }
}

.modal-body {
  padding: 20px;
  overflow-y: auto;
  flex: 1;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 16px 20px;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
  flex-shrink: 0;
}

// Form Elements
.form-group {
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;

  .required {
    color: #dc2626;
  }
}

.form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  color: #1A1A1A;
  background: #ffffff;

  &::placeholder {
    color: #9ca3af;
  }

  &:focus {
    outline: none;
    border-color: #7c3aed;
    box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
  }

  &:disabled {
    background: #f3f4f6;
    color: #9ca3af;
    cursor: not-allowed;
  }
}

.form-help {
  display: block;
  font-size: 12px;
  color: #9ca3af;
  margin-top: 4px;
}

// DNS Records
.dns-intro {
  margin: 0 0 24px 0;
  font-size: 14px;
  color: #6b7280;
  line-height: 1.5;
}

.dns-records-grouped {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.dns-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dns-group-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #1A1A1A;
}

.dns-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;

  thead {
    tr {
      background: #f9fafb;
    }

    th {
      text-align: left;
      padding: 10px 12px;
      font-size: 11px;
      font-weight: 600;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-top: 1px solid #e5e7eb;
      border-bottom: 1px solid #e5e7eb;

      &:first-child {
        border-left: 1px solid #e5e7eb;
      }

      &:last-child {
        border-right: 1px solid #e5e7eb;
      }
    }
  }

  tbody {
    tr {
      &:hover {
        background: #f9fafb;
      }
    }

    td {
      padding: 12px;
      color: #1A1A1A;
      border-bottom: 1px solid #e5e7eb;
      vertical-align: middle;

      &:first-child {
        border-left: 1px solid #e5e7eb;
      }

      &:last-child {
        border-right: 1px solid #e5e7eb;
        color: #6b7280;
      }
    }
  }
}

.dns-cell-value {
  display: flex;
  align-items: center;
  gap: 8px;

  span {
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 12px;
    word-break: break-all;
  }
}

.btn-copy-inline {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
  opacity: 0.5;

  svg {
    width: 14px;
    height: 14px;
    color: #6b7280;
  }

  &:hover {
    opacity: 1;
    background: #e5e7eb;

    svg {
      color: #7c3aed;
    }
  }
}

.dns-proxy-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #6b7280;

  svg {
    width: 14px;
    height: 14px;
    color: #9ca3af;
  }
}

.empty-dns {
  padding: 24px;
  text-align: center;

  p {
    margin: 0;
    font-size: 14px;
    color: #6b7280;
  }
}

.dns-notice {
  display: flex;
  gap: 12px;
  margin-top: 20px;
  padding: 14px;
  background: #fef3c7;
  border-radius: 8px;
  border: 1px solid #fcd34d;

  svg {
    width: 20px;
    height: 20px;
    color: #92400e;
    flex-shrink: 0;
    margin-top: 1px;
  }

  p {
    margin: 0;
    font-size: 13px;
    color: #92400e;
    line-height: 1.5;
  }
}

.modal-header-title {
  display: flex;
  align-items: center;
  gap: 10px;

  svg {
    width: 20px;
    height: 20px;
    color: #6b7280;
  }

  h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: #1A1A1A;
  }
}

// Responsive
@media (max-width: 768px) {
  .page-title {
    font-size: 20px;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .domain-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .domain-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .modal-footer {
    flex-direction: column;

    button {
      width: 100%;
    }
  }

  .message-toast {
    left: 16px;
    right: 16px;
    bottom: 16px;
  }
}
</style>
