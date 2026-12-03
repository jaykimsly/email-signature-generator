import React from 'react';
import { FormData, Colors, Layout, TabType } from '../types';
import { generateSignatureHTML } from '../utils';

interface Props {
  data: FormData;
  colors: Colors;
  layout: Layout;
  activeTab: TabType;
  compact?: boolean;
}

const WIDTHS: Record<TabType, number> = { desktop: 640, tablet: 520, mobile: 360 };

/** Shows exactly the HTML that gets copied or downloaded, so the preview can't drift from the result. */
export const SignaturePreview: React.FC<Props> = ({ data, colors, layout, activeTab, compact = false }) => (
  <div style={{ width: compact ? '100%' : WIDTHS[activeTab], maxWidth: '100%', margin: '0 auto', overflowX: 'auto', background: '#fff', padding: compact ? 0 : 12, borderRadius: 8 }}>
    <div dangerouslySetInnerHTML={{ __html: generateSignatureHTML(data, colors, layout) }} />
  </div>
);
