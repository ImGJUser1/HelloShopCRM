import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { evaluate } from 'mathjs';
import grapesjs from 'grapesjs';
import 'grapesjs/dist/css/grapes.min.css';
import html2pdf from 'html2pdf.js';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import GlobalHeader from '../../components/ui/GlobalHeader';
import NavigationBreadcrumb from '../../components/ui/NavigationBreadcrumb';
import BottomTabNavigation from '../../components/ui/BottomTabNavigation';
import DashboardQuickActions from '../../components/ui/DashboardQuickActions';

const POCreation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const editorRef = useRef(null);
  const [editor, setEditor] = useState(null);
  const [templateName, setTemplateName] = useState('');
  const [savedTemplates, setSavedTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [isLocked, setIsLocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [prefillData, setPrefillData] = useState(null);
  const [showTemplateModal, setShowTemplateModal] = useState(false);

  // Load saved templates on mount
  useEffect(() => {
    loadSavedTemplates();
  }, []);

  const loadSavedTemplates = async () => {
    try {
      const res = await axios.get('/api/po-templates');
      setSavedTemplates(res.data.templates || []);
    } catch (err) {
      console.error('Failed to load templates:', err);
    }
  };

  // Init GrapesJS editor
  useEffect(() => {
    if (editorRef.current && !editor) {
      const ed = grapesjs.init({
        container: '#gjs',
        height: '70vh',
        width: '100%',
        storageManager: false,
        panels: { 
          defaults: [
            {
              id: 'basic-actions',
              el: '.panel__basic-actions',
              buttons: [
                {
                  id: 'visibility',
                  active: true,
                  className: 'btn-toggle-borders',
                  label: '👁️',
                  command: 'sw-visibility',
                },
              ],
            },
          ] 
        },
        blockManager: {
          appendTo: '#blocks',
          blocks: [
            {
              id: 'section',
              label: 'Section',
              content: '<div class="section" style="padding: 20px; margin: 10px 0; border: 1px dashed #ccc;"><h2>Section Title</h2><p>Section content</p></div>',
              category: 'Layout',
            },
            {
              id: 'text',
              label: 'Text',
              content: '<div style="padding: 10px;">Editable Text Block</div>',
              category: 'Basic',
            },
            {
              id: 'heading',
              label: 'Heading',
              content: '<h1 style="padding: 10px;">Your Heading</h1>',
              category: 'Basic',
            },
            {
              id: 'image',
              label: 'Image',
              content: { type: 'image', src: 'https://via.placeholder.com/350x250/78c5d6/fff', style: { width: '100%', maxWidth: '400px', maxHeight: '400px' } },
              category: 'Basic',
            },
            {
              id: 'logo',
              label: 'Logo',
              content: '<div style="text-align: center; padding: 20px;"><img src="/assets/images/HEllo SHOP CRM.png" alt="Logo" style="height: 80px; max-width: 400px; max-height: 400px; object-fit: contain;"/></div>',
              category: 'Basic',
            },
            {
              id: 'table',
              label: 'Table',
              content: `
                <table class="po-table" style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                  <thead>
                    <tr style="background: #f5f5f5;">
                      <th style="border: 1px solid #ddd; padding: 10px;">Item</th>
                      <th style="border: 1px solid #ddd; padding: 10px;">Qty</th>
                      <th style="border: 1px solid #ddd; padding: 10px;">Price</th>
                      <th style="border: 1px solid #ddd; padding: 10px;">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style="border: 1px solid #ddd; padding: 10px;">Item 1</td>
                      <td style="border: 1px solid #ddd; padding: 10px;">1</td>
                      <td style="border: 1px solid #ddd; padding: 10px;">₹100</td>
                      <td style="border: 1px solid #ddd; padding: 10px;">₹100</td>
                    </tr>
                  </tbody>
                </table>
              `,
              category: 'Data',
            },
            {
              id: 'two-columns',
              label: '2 Columns',
              content: `
                <div style="display: flex; gap: 20px; padding: 10px;">
                  <div style="flex: 1; border: 1px dashed #ccc; padding: 20px;">Column 1</div>
                  <div style="flex: 1; border: 1px dashed #ccc; padding: 20px;">Column 2</div>
                </div>
              `,
              category: 'Layout',
            },
            {
              id: 'button',
              label: 'Button',
              content: '<a href="#" style="display: inline-block; padding: 10px 20px; background: #4CAF50; color: white; text-decoration: none; border-radius: 5px;">Button</a>',
              category: 'Basic',
            },
            {
              id: 'divider',
              label: 'Divider',
              content: '<hr style="border: none; border-top: 2px solid #ddd; margin: 20px 0;">',
              category: 'Layout',
            },
          ],
        },
        styleManager: {
          sectors: [
            {
              name: 'General',
              open: true,
              properties: [
                'width',
                'height',
                'padding',
                'margin',
                'background-color',
                'color',
                'font-size',
                'font-weight',
                'text-align',
                'border',
                'border-radius',
              ],
            },
          ],
        },
      });
      
      setEditor(ed);

      // Restrict image sizes globally - CRITICAL FIX
      ed.on('component:add', (component) => {
        if (component.get('type') === 'image') {
          // Force max dimensions
          component.addStyle({
            'max-width': '400px',
            'max-height': '400px',
            'width': 'auto',
            'height': 'auto',
            'object-fit': 'contain'
          });
        }
      });

      // Monitor all components for images
      ed.on('component:update', (component) => {
        if (component.get('type') === 'image') {
          const currentStyle = component.getStyle();
          if (!currentStyle['max-width'] || !currentStyle['max-height']) {
            component.addStyle({
              'max-width': '400px',
              'max-height': '400px',
              'width': 'auto',
              'height': 'auto',
              'object-fit': 'contain'
            });
          }
        }
      });

      // Handle image selections
      ed.on('component:selected', (component) => {
        if (component.get('type') === 'image') {
          component.addStyle({
            'max-width': '400px',
            'max-height': '400px',
            'width': 'auto',
            'height': 'auto',
            'object-fit': 'contain'
          });
        }
      });

      // Prefill if data from quotation
      if (location.state?.prefill) {
        setPrefillData(location.state.prefill);
        const prefillHTML = generatePrefillHTML(location.state.prefill);
        ed.setComponents(prefillHTML);
      }
    }

    return () => {
      if (editor) {
        editor.destroy();
      }
    };
  }, [location.state]);

  const generatePrefillHTML = (prefill) => {
    const { items, customer, date, notes, businessProfile } = prefill;
    
    let html = `
      <div style="max-width: 800px; margin: 0 auto; padding: 40px; font-family: Arial, sans-serif;">
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px;">
          ${businessProfile?.logo ? `<img src="${businessProfile.logo}" alt="Logo" style="height: 80px; max-width: 400px; max-height: 400px; object-fit: contain; margin-bottom: 10px;">` : ''}
          <h1 style="margin: 10px 0; color: #333;">${businessProfile?.name || 'Your Company Name'}</h1>
          <p style="margin: 5px 0;">${businessProfile?.address || 'Company Address'}</p>
          <p style="margin: 5px 0;">GSTIN: ${businessProfile?.gstin || 'N/A'} | Phone: ${businessProfile?.phone || 'N/A'}</p>
          <p style="margin: 5px 0;">Email: ${businessProfile?.email || 'N/A'}</p>
        </div>

        <!-- Document Title -->
        <h2 style="text-align: center; color: #333; margin: 30px 0;">PURCHASE ORDER</h2>

        <!-- Customer & Date Info -->
        <div style="display: flex; justify-content: space-between; margin-bottom: 30px;">
          <div>
            <p><strong>To:</strong> ${customer?.name || customer?.id || 'Customer Name'}</p>
            ${customer?.phone ? `<p><strong>Phone:</strong> ${customer.phone}</p>` : ''}
          </div>
          <div style="text-align: right;">
            <p><strong>Date:</strong> ${date}</p>
            <p><strong>PO #:</strong> ${Math.floor(Math.random() * 100000)}</p>
          </div>
        </div>

        <!-- Items Table -->
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <thead>
            <tr style="background: #f5f5f5;">
              <th style="border: 1px solid #ddd; padding: 12px; text-align: left;">#</th>
              <th style="border: 1px solid #ddd; padding: 12px; text-align: left;">Item</th>
              <th style="border: 1px solid #ddd; padding: 12px; text-align: center;">Qty</th>
              <th style="border: 1px solid #ddd; padding: 12px; text-align: right;">Unit Price</th>
              <th style="border: 1px solid #ddd; padding: 12px; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
    `;

    let total = 0;
    items.forEach((item, idx) => {
      const itemTotal = item.price * item.qty;
      total += itemTotal;
      html += `
        <tr>
          <td style="border: 1px solid #ddd; padding: 10px;">${idx + 1}</td>
          <td style="border: 1px solid #ddd; padding: 10px;">${item.name}</td>
          <td style="border: 1px solid #ddd; padding: 10px; text-align: center;">${item.qty}</td>
          <td style="border: 1px solid #ddd; padding: 10px; text-align: right;">₹${item.price.toFixed(2)}</td>
          <td style="border: 1px solid #ddd; padding: 10px; text-align: right;">₹${itemTotal.toFixed(2)}</td>
        </tr>
      `;
    });

    html += `
          </tbody>
          <tfoot>
            <tr style="background: #f5f5f5; font-weight: bold;">
              <td colspan="4" style="border: 1px solid #ddd; padding: 12px; text-align: right;">Total:</td>
              <td style="border: 1px solid #ddd; padding: 12px; text-align: right;">₹${total.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>

        ${notes ? `
          <div style="margin-top: 30px; padding: 15px; background: #f9f9f9; border-left: 4px solid #333;">
            <p><strong>Notes:</strong></p>
            <p>${notes}</p>
          </div>
        ` : ''}

        <!-- Footer -->
        <div style="margin-top: 50px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #666;">
          <p>Thank you for your business!</p>
        </div>
      </div>
    `;

    return html;
  };

  const saveTemplate = async () => {
    if (!templateName.trim()) {
      setError('Template name is required');
      setSuccess('');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const html = editor.getHtml();
      const css = editor.getCss();
      const components = editor.getComponents();
      const styles = editor.getStyle();

      const templateData = {
        html,
        css,
        components: JSON.stringify(components),
        styles: JSON.stringify(styles),
      };

      await axios.post('/api/po-templates', {
        name: templateName,
        data: JSON.stringify(templateData),
        locked: isLocked,
      });

      setSuccess('Template saved successfully!');
      setError('');
      loadSavedTemplates();
      setTemplateName('');
    } catch (err) {
      setError('Failed to save template');
      setSuccess('');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadTemplate = async (templateId) => {
    if (!templateId) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await axios.get(`/api/po-templates/${templateId}`);
      const templateData = JSON.parse(res.data.data);

      if (templateData.components) {
        editor.setComponents(JSON.parse(templateData.components));
      }
      if (templateData.styles) {
        editor.setStyle(JSON.parse(templateData.styles));
      }

      setIsLocked(res.data.locked || false);
      setSuccess('Template loaded successfully!');
      setError('');
      setShowTemplateModal(false);
    } catch (err) {
      setError('Failed to load template');
      setSuccess('');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteTemplate = async (templateId) => {
    if (!confirm('Are you sure you want to delete this template?')) return;

    try {
      await axios.delete(`/api/po-templates/${templateId}`);
      setSuccess('Template deleted successfully!');
      loadSavedTemplates();
    } catch (err) {
      setError('Failed to delete template');
      console.error(err);
    }
  };

  const exportPDF = () => {
    const element = document.querySelector('#gjs .gjs-frame');
    const opt = {
      margin: 10,
      filename: `${templateName || 'PO'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    };
    html2pdf().set(opt).from(element).save();
  };

  const toggleLock = () => {
    setIsLocked(!isLocked);
    if (editor) {
      const wrapper = editor.DomComponents.getWrapper();
      wrapper.set('locked', !isLocked);
    }
  };

  const clearCanvas = () => {
    if (confirm('Are you sure you want to clear the canvas?')) {
      editor.setComponents('');
      editor.setStyle('');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <GlobalHeader />
      <NavigationBreadcrumb current="PO Creation" />
      <div className="pt-14 pb-20 lg:pl-60">
        <div className="max-w-7xl mx-auto p-4">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">Create Purchase Order</h1>
            <Button onClick={() => navigate('/quotation-creation')} className="bg-gray-500">
              ← Back
            </Button>
          </div>

          {/* Controls */}
          <div className="mb-4 p-4 bg-white rounded shadow">
            <div className="flex flex-wrap gap-3 items-center mb-3">
              <Input
                placeholder="Template Name"
                value={templateName}
                onChange={e => setTemplateName(e.target.value)}
                className="w-64"
              />
              <Button onClick={saveTemplate} loading={loading} className="bg-green-500 text-white">
                💾 Save Template
              </Button>
              <Button onClick={() => setShowTemplateModal(true)} className="bg-blue-500 text-white">
                📁 Load Template
              </Button>
              <Button onClick={exportPDF} className="bg-purple-500 text-white">
                📄 Export PDF
              </Button>
              <Button onClick={clearCanvas} className="bg-orange-500 text-white">
                🗑️ Clear Canvas
              </Button>
              <Button onClick={toggleLock} className={`${isLocked ? 'bg-red-500' : 'bg-gray-500'} text-white`}>
                {isLocked ? '🔒 Locked' : '🔓 Unlocked'}
              </Button>
            </div>

            {error && <div className="text-red-600 font-semibold mb-2">❌ {error}</div>}
            {success && <div className="text-green-600 font-semibold mb-2">✅ {success}</div>}

            {prefillData && (
              <div className="p-3 bg-blue-50 rounded border border-blue-200">
                <strong>📋 Prefilled Data:</strong> {prefillData.items.length} items from quotation loaded.
              </div>
            )}
          </div>

          {/* Editor Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            {/* Blocks Panel */}
            <div className="lg:col-span-1 bg-white rounded shadow p-4 max-h-[70vh] overflow-y-auto">
              <h3 className="font-bold mb-3 text-lg">📦 Blocks</h3>
              <div id="blocks"></div>
            </div>

            {/* Editor Canvas */}
            <div className="lg:col-span-4 bg-white rounded shadow">
              <div className="panel__basic-actions p-2 border-b"></div>
              <div id="gjs" ref={editorRef} className={isLocked ? 'locked' : ''}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Template Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">📁 Saved Templates</h2>
              <button onClick={() => setShowTemplateModal(false)} className="text-2xl">×</button>
            </div>

            {savedTemplates.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No saved templates yet. Create and save your first template!</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedTemplates.map(template => (
                  <div key={template.id} className="border rounded p-4 hover:shadow-lg transition">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-lg">{template.name}</h3>
                      {template.locked && <span className="text-red-500">🔒</span>}
                    </div>
                    <p className="text-sm text-gray-500 mb-3">
                      Created: {new Date(template.createdAt).toLocaleDateString()}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => loadTemplate(template.id)}
                        className="bg-blue-500 text-white flex-1"
                        size="sm"
                      >
                        Load
                      </Button>
                      <Button
                        onClick={() => deleteTemplate(template.id)}
                        className="bg-red-500 text-white"
                        size="sm"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <BottomTabNavigation />
      <DashboardQuickActions />

      <style>{`
        .locked .gjs-frame { pointer-events: none; opacity: 0.7; }
        .po-table { border-collapse: collapse; width: 100%; }
        .po-table td, .po-table th { border: 1px solid #ddd; padding: 8px; }
        #blocks { display: grid; gap: 10px; }
        .gjs-block { 
          padding: 10px; 
          border: 1px solid #ddd; 
          border-radius: 5px; 
          cursor: pointer;
          text-align: center;
          transition: all 0.3s;
        }
        .gjs-block:hover { 
          background: #f0f0f0; 
          border-color: #4CAF50;
          transform: translateY(-2px);
        }
        .gjs-frame { 
          border: none; 
          width: 100%; 
        }
        /* Global image size restriction - CRITICAL */
        .gjs-frame img,
        img {
          max-width: 400px !important;
          max-height: 400px !important;
          width: auto !important;
          height: auto !important;
          object-fit: contain !important;
        }
        /* Table cell images - extra restriction */
        td img {
          max-width: 200px !important;
          max-height: 200px !important;
        }
        /* Allow smaller logos to stay small */
        img[style*="height: 80px"] {
          max-width: 400px !important;
          max-height: 400px !important;
        }
      `}</style>
    </div>
  );
};

export default POCreation;