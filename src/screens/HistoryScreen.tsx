import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View, StyleSheet } from 'react-native';
import { C, F, fmtClock, fmtDate, scoreTone, t } from '../theme';
import { Session } from '../store';
import { Chip, SectionLabel, Tag } from '../components/ui';
import { SearchIcon, TrashIcon } from '../components/icons';

interface Props {
  sessions: Session[];
  onDelete: (id: string) => void;
  onOpen: (s: Session) => void;
}

type Filter = 'all' | 'question' | 'topic' | 'drill';
type Sort = 'newest' | 'score';

export default function HistoryScreen({ sessions, onDelete, onOpen }: Props) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('newest');

  const visible = useMemo(() => {
    let list = sessions;
    if (filter !== 'all') list = list.filter((s) => s.promptKind === filter);
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((s) => s.promptText.toLowerCase().includes(q) || s.frameworkName.toLowerCase().includes(q) || s.category.toLowerCase().includes(q) || (s.notes.words ?? '').toLowerCase().includes(q));
    return [...list].sort((a, b) =>
      sort === 'newest' ? b.dateISO.localeCompare(a.dateISO) : b.score - a.score
    );
  }, [sessions, filter, query, sort]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={[t.hero, { marginTop: 10 }]}>Your takes</Text>
        <Text style={[t.body, { marginBottom: 16 }]}>Every rep, kept. Replay, review, and watch the arc.</Text>

        <View style={styles.searchBox}>
          <SearchIcon size={17} color={C.textFaint} />
          <TextInput
            testID="history-search"
            value={query}
            onChangeText={setQuery}
            placeholder="Search prompts, frameworks, categories…"
            placeholderTextColor={C.textFaint}
            style={styles.searchInput}
          />
        </View>

        <View style={styles.filterRow}>
          <Chip label="All" active={filter === 'all'} onPress={() => setFilter('all')} />
          <Chip label="Questions" active={filter === 'question'} onPress={() => setFilter('question')} color={C.coral} />
          <Chip label="Topics" active={filter === 'topic'} onPress={() => setFilter('topic')} color={C.cyan} />
          <Chip label="Drills" active={filter === 'drill'} onPress={() => setFilter('drill')} color={C.mint} />
          <View style={{ flex: 1 }} />
          <Chip
            label={sort === 'newest' ? 'Newest ↓' : 'Top score ↓'}
            active
            color={C.amber}
            onPress={() => setSort((s) => (s === 'newest' ? 'score' : 'newest'))}
          />
        </View>

        <SectionLabel>{`${visible.length} session${visible.length === 1 ? '' : 's'}`}</SectionLabel>

        {visible.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Nothing on the shelf yet</Text>
            <Text style={[t.small, { textAlign: 'center' }]}>
              {sessions.length === 0
                ? 'Take the stage once and your first take will live here.'
                : 'No takes match that search. Loosen the filters.'}
            </Text>
          </View>
        ) : (
          visible.map((s) => (
            <Pressable key={s.id} testID={`take-${s.id}`} onPress={() => onOpen(s)} style={({ pressed }) => [styles.row, pressed && { opacity: 0.8 }]}>
              <View style={[styles.scoreBadge, { borderColor: scoreTone(s.score) }]}>
                <Text testID={`score-${s.id}`} style={[styles.scoreText, { color: scoreTone(s.score) }]}>{s.score}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle} numberOfLines={2}>{s.promptText}</Text>
                <View style={styles.rowMeta}>
                  <Text style={t.small}>{fmtDate(s.dateISO)}</Text>
                  <Text style={t.small}>·</Text>
                  <Text style={t.small}>{fmtClock(s.spokenSec)}</Text>
                  <Tag text={s.frameworkName} color={C.violetBright} />
                  {!s.recorded && <Tag text="TIMER" color={C.textFaint} />}
                </View>
              </View>
              <Pressable testID={`delete-${s.id}`} onPress={() => onDelete(s.id)} hitSlop={8} style={({ pressed }) => [styles.deleteBtn, pressed && { opacity: 0.6 }]}>
                <TrashIcon size={16} color={C.textFaint} />
              </Pressable>
            </Pressable>
          ))
        )}
        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingTop: 8 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 9,
    backgroundColor: C.surface, borderRadius: 14, borderWidth: 1, borderColor: C.border,
    paddingHorizontal: 13, paddingVertical: 11, marginBottom: 12,
  },
  searchInput: { flex: 1, fontFamily: F.body, fontSize: 14, color: C.text, paddingVertical: 0 },
  filterRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', rowGap: 8 },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: C.surface, borderRadius: 16, borderWidth: 1, borderColor: C.borderSoft,
    padding: 13, marginBottom: 9,
  },
  scoreBadge: {
    width: 46, height: 46, borderRadius: 15, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface2,
  },
  scoreText: { fontFamily: F.display, fontSize: 16 },
  rowTitle: { fontFamily: F.bodySemi, fontSize: 13, color: C.text, lineHeight: 18, marginBottom: 6 },
  rowMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  deleteBtn: {
    width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.surface2,
  },
  empty: {
    alignItems: 'center', gap: 8, paddingVertical: 40,
    backgroundColor: C.surface, borderRadius: 18, borderWidth: 1, borderColor: C.borderSoft,
  },
  emptyTitle: { fontFamily: F.displayMed, fontSize: 16, color: C.text },
});