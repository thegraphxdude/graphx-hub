import { useEffect } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { SectionHeader, SegmentedControl } from '../ui';
import { Placeholder } from '../screens/Placeholder';
import { useNavMemory } from './NavMemory';
import { SECTIONS, SECTION_ICONS, type SectionId } from './sections';

/**
 * A section page (Health, Money, Studio): header, segmented control bound to
 * /:section/:segment, and the segment's screen (placeholders for now).
 */
export function SectionLayout({ section: id }: { section: SectionId }) {
  const section = SECTIONS[id];
  const { segment: param } = useParams();
  const navigate = useNavigate();
  const { lastSegment, remember } = useNavMemory();
  const segment = section.segments.find((s) => s.value === param);

  useEffect(() => {
    if (segment) remember(id, segment.value);
  }, [id, segment, remember]);

  if (!segment) {
    // /health or /health/unknown → the remembered segment, else the first one.
    const fallback = lastSegment[id] ?? section.segments[0]!.value;
    return <Navigate to={`/${id}/${fallback}`} replace />;
  }

  return (
    <>
      {/* No status line until real data exists (decision 2026-12-02). */}
      <SectionHeader title={section.title} />
      <div className="mt-4">
        <SegmentedControl
          label={`${section.title} sections`}
          accent={section.accent}
          options={section.segments}
          value={segment.value}
          // replace: Back leaves the section instead of stepping through segments.
          onChange={(v) => void navigate(`/${id}/${v}`, { replace: true })}
        />
      </div>
      <div className="mt-3">
        <Placeholder
          icon={SECTION_ICONS[id]}
          accent={section.accent}
          title={segment.label}
          comingIn={segment.comingIn}
        />
      </div>
    </>
  );
}
