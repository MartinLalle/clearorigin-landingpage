'use client';

import {
	Fragment,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from 'react';
import type { LangCode } from '@/lib/i18n';
import {
	getDemoStrings,
	type DemoStrings,
} from '@/content/importer-demo/strings';
import { LOT, PRODUCERS } from '@/content/importer-demo/data';
import { PARCELS } from '@/content/importer-demo/parcels';
import type {
	DemoParcel,
	DemoProducer,
	Risk,
	VerifierStatus,
} from '@/content/importer-demo/types';
import TraceabilityPanel from './TraceabilityPanel';

// Reproduction de la page publique d'un lot de l'app (ImporterLotDetail) sur données fictives :
// en-tête du lot, informations, statistiques cliquables, zone « Recommandation IA » inerte,
// tableau dépliable des producteurs d'origine, puis la carte de traçabilité. Des faits, aucun verdict.

type DocStatus =
	| 'Valid'
	| 'Permanent'
	| 'Missing'
	| 'Expired'
	| 'NotApplicable';
type ProducerFilter = 'incompleteDocuments' | 'highRisk' | 'mediumRisk';

const STATUS_MAP: Record<VerifierStatus, DocStatus> = {
	valid: 'Valid',
	permanent: 'Permanent',
	missing: 'Missing',
	expired: 'Expired',
	na: 'NotApplicable',
};

/** Écarts d'abord (manquant, expiré), puis ce qui est en règle. */
const STATUS_RANK: Record<DocStatus, number> = {
	Missing: 0,
	Expired: 1,
	Valid: 2,
	Permanent: 3,
	NotApplicable: 4,
};

/** Du plus préoccupant au moins préoccupant : le risque d'un producteur est le premier présent. */
const RISK_ORDER: Risk[] = ['high', 'medium', 'unknown', 'low'];
const PARCEL_RISKS: Risk[] = ['low', 'medium', 'high', 'unknown'];

type ComplianceDoc = {
	key: string;
	number: string;
	title: string;
	status: DocStatus;
	file?: string;
	validUntil?: string;
};

type ProducerCompliance = {
	producer: DemoProducer;
	parcels: DemoParcel[];
	documents: ComplianceDoc[];
	documentsValid: number;
	documentsTotal: number;
	risk: Risk | null;
	incomplete: boolean;
};

function buildCompliance(producer: DemoProducer): ProducerCompliance {
	const documents = producer.principles.flatMap((principle) => {
		const number = principle.title.match(/^\d+/)?.[0] ?? '';
		return principle.verifiers.map((verifier, index) => ({
			key: `${number}-${index}`,
			number,
			title: verifier.label,
			status: STATUS_MAP[verifier.status],
			file: verifier.file,
			validUntil: verifier.validUntil,
		}));
	});
	const applicable = documents.filter((d) => d.status !== 'NotApplicable');
	const parcels = PARCELS.filter((parcel) => parcel.producerId === producer.id);
	return {
		producer,
		parcels,
		documents,
		documentsValid: applicable.filter(
			(d) => d.status === 'Valid' || d.status === 'Permanent',
		).length,
		documentsTotal: applicable.length,
		risk:
			RISK_ORDER.find((risk) => parcels.some((p) => p.risk === risk)) ?? null,
		incomplete: documents.some(
			(d) => d.status === 'Missing' || d.status === 'Expired',
		),
	};
}

const matchesFilter = (p: ProducerCompliance, filter: ProducerFilter) =>
	filter === 'incompleteDocuments'
		? p.incomplete
		: p.parcels.some(
				(parcel) => parcel.risk === (filter === 'highRisk' ? 'high' : 'medium'),
			);

/** Début de validité fictif d'un document daté : un an avant son échéance (jj/mm/aaaa → aaaa-mm-jj). */
function oneYearBefore(date: string): string {
	const [d, m, y] = date.split('/').map(Number);
	const start = new Date(Date.UTC(y - 1, m - 1, d + 1));
	const pad = (n: number) => String(n).padStart(2, '0');
	return `${start.getUTCFullYear()}-${pad(start.getUTCMonth() + 1)}-${pad(start.getUTCDate())}`;
}

/** jj/mm/aaaa → aaaa-mm-jj, le format de date de la vue importateur de l'app. */
const iso = (date: string) => date.split('/').reverse().join('-');

/** Centre approximatif d'un anneau GeoJSON fermé ([lng, lat]) : moyenne des sommets. */
function ringCenter(ring: DemoParcel['ring']): { lat: number; lng: number } {
	const points = (ring as number[][]).slice(0, -1);
	return {
		lng: points.reduce((sum, p) => sum + p[0], 0) / points.length,
		lat: points.reduce((sum, p) => sum + p[1], 0) / points.length,
	};
}

const riskLabel = (t: DemoStrings['t'], risk: Risk) =>
	t(
		risk === 'low'
			? 'compliance.risk.Low'
			: risk === 'medium'
				? 'compliance.risk.Medium'
				: risk === 'high'
					? 'compliance.risk.High'
					: 'compliance.risk.NotEvaluated',
	);

export default function DemoApp({ lang }: { lang: LangCode }) {
	const strings = getDemoStrings(lang);
	const { t, sim } = strings;
	const [shareOpen, setShareOpen] = useState(false);
	const [filter, setFilter] = useState<ProducerFilter | null>(null);
	const [requestedParcel, setRequestedParcel] = useState<{
		id: string;
		nonce: number;
	} | null>(null);
	const [selectedParcelId, setSelectedParcelId] = useState<string | null>(null);
	const [toast, setToast] = useState<{ text: string; nonce: number } | null>(
		null,
	);

	const compliance = useMemo(() => PRODUCERS.map(buildCompliance), []);
	const counts: Record<ProducerFilter, number> = {
		incompleteDocuments: compliance.filter((p) =>
			matchesFilter(p, 'incompleteDocuments'),
		).length,
		highRisk: compliance.filter((p) => matchesFilter(p, 'highRisk')).length,
		mediumRisk: compliance.filter((p) => matchesFilter(p, 'mediumRisk')).length,
	};
	// Comme l'app : les producteurs avec un écart d'abord.
	const ordered = [...compliance].sort(
		(a, b) => Number(b.incomplete) - Number(a.incomplete),
	);
	const listed = filter
		? ordered.filter((p) => matchesFilter(p, filter))
		: ordered;

	const notInSim = useCallback(
		() => setToast({ text: sim.notInSim, nonce: Date.now() }),
		[sim.notInSim],
	);
	useEffect(() => {
		if (!toast) return;
		const timer = window.setTimeout(() => setToast(null), 2600);
		return () => window.clearTimeout(timer);
	}, [toast]);

	const selectParcel = useCallback(
		(id: string) =>
			setRequestedParcel((previous) => ({
				id,
				nonce: (previous?.nonce ?? 0) + 1,
			})),
		[],
	);

	return (
		<div className="demo-app">
			<div className="demo-app__bar">
				<div className="demo-app__bar-inner">
					<img
						src="/images/logo_white.png"
						alt="ClearOrigin"
						width={128}
						height={20}
						className="demo-app__logo"
					/>
					<span className="demo-app__suffix">{t('publicLot.brandSuffix')}</span>
				</div>
			</div>

			<div className="demo-app__body">
				<LotHeader strings={strings} onShare={() => setShareOpen(true)} />
				<ShareDialog
					strings={strings}
					open={shareOpen}
					onClose={() => setShareOpen(false)}
				/>
				<LotInformation strings={strings} />
				<Statistics
					strings={strings}
					compliance={compliance}
					counts={counts}
					active={filter}
					onToggle={(next) =>
						setFilter((current) => (current === next ? null : next))
					}
				/>
				<AiPlaceholder strings={strings} />

				<section className="demo-panel">
					<header className="demo-panel__head demo-producers__head">
						<h2 className="demo-h6 demo-producers__title">
							{filter
								? t('compliance.producers_title_filtered', {
										shown: listed.length,
										total: compliance.length,
									})
								: t('compliance.producers_title', {
										count: compliance.length,
									})}
						</h2>
						{filter && (
							<span className="demo-filter-status">
								<span className="demo-caption">
									{t('compliance.filter_active', {
										label: t(`compliance.filter.${filter}`),
									})}
								</span>
								<button
									type="button"
									className="demo-btn demo-btn--text demo-btn--sm"
									onClick={() => setFilter(null)}
								>
									<CloseIcon />
									{t('compliance.filter_clear')}
								</button>
							</span>
						)}
						<button
							type="button"
							className="demo-btn demo-btn--outlined demo-btn--sm demo-producers__download"
							onClick={notInSim}
						>
							<DownloadIcon />
							{t('publicLot.downloadAllParcels')}
						</button>
					</header>
					<ProducersTable
						strings={strings}
						lang={lang}
						producers={listed}
						selectedParcelId={selectedParcelId}
						onSelectParcel={selectParcel}
						onNotInSim={notInSim}
					/>
				</section>

				<TraceabilityPanel
					lang={lang}
					requestedParcel={requestedParcel}
					onSelectedParcelChange={setSelectedParcelId}
				/>
			</div>

			{toast && (
				<div key={toast.nonce} className="demo-toast" role="status">
					{toast.text}
				</div>
			)}
		</div>
	);
}

function LotHeader({
	strings: { t, sim },
	onShare,
}: {
	strings: DemoStrings;
	onShare: () => void;
}) {
	return (
		<div className="demo-lot-header">
			<div className="demo-lot-header__text">
				<span className="demo-caption">
					{t('publicLot.sharedBy', { exporter: LOT.exporter })}
				</span>
				<h1 className="demo-h5">
					{t('publicLot.lotTitle', { reference: LOT.reference })}
				</h1>
				<span className="demo-muted demo-small">
					{LOT.quantity} ·{' '}
					{t('publicLot.arrivingIn', {
						country: sim.countries[LOT.arrivalCountry],
					})}
				</span>
			</div>
			<button
				type="button"
				className="demo-btn demo-btn--primary"
				onClick={onShare}
			>
				<ShareIcon />
				{t('publicLot.share')}
			</button>
		</div>
	);
}

function ShareDialog({
	strings: { t, sim },
	open,
	onClose,
}: {
	strings: DemoStrings;
	open: boolean;
	onClose: () => void;
}) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const [link, setLink] = useState('');
	const [copied, setCopied] = useState<'copied' | 'manual' | null>(null);
	const [email, setEmail] = useState('');
	const [result, setResult] = useState<
		{ kind: 'sent'; email: string } | { kind: 'invalid' } | null
	>(null);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;
		if (open && !dialog.open) {
			setLink(window.location.href.split('#')[0]);
			setCopied(null);
			setResult(null);
			dialog.showModal();
		}
		if (!open && dialog.open) dialog.close();
	}, [open]);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(link);
			setCopied('copied');
		} catch {
			setCopied('manual');
		}
	};

	return (
		<dialog
			ref={dialogRef}
			className="demo-share"
			aria-labelledby="demo-share-title"
			onClose={onClose}
		>
			<div className="demo-share__head">
				<h2 id="demo-share-title" className="demo-h6">
					{t('publicLot.shareTitle')}
				</h2>
				<button
					type="button"
					className="demo-icon-btn"
					aria-label={t('common.close')}
					onClick={onClose}
				>
					<CloseIcon />
				</button>
			</div>

			<div className="demo-share__block">
				<strong className="demo-small">{t('publicLot.shareLinkTitle')}</strong>
				<div className="demo-share__row">
					<input
						className="demo-input"
						readOnly
						value={link}
						onFocus={(event) => event.target.select()}
						aria-label={t('publicLot.shareLinkTitle')}
					/>
					<button
						type="button"
						className="demo-btn demo-btn--outlined"
						onClick={() => void copy()}
					>
						<CopyIcon />
						{t('publicLot.shareCopy')}
					</button>
				</div>
				<span className="demo-caption">{t('publicLot.shareLinkHint')}</span>
				{copied && (
					<span
						className={`demo-caption${copied === 'copied' ? ' demo-text-success' : ''}`}
						role="status"
					>
						{copied === 'copied'
							? t('publicLot.shareCopied')
							: t('publicLot.shareCopyManual')}
					</span>
				)}
			</div>

			<form
				className="demo-share__block"
				noValidate
				onSubmit={(event) => {
					event.preventDefault();
					const address = email.trim();
					if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
						setResult({ kind: 'invalid' });
						return;
					}
					setResult({ kind: 'sent', email: address });
					setEmail('');
				}}
			>
				<strong className="demo-small">{t('publicLot.shareEmailTitle')}</strong>
				<div className="demo-share__row">
					<input
						className="demo-input"
						type="email"
						placeholder={t('publicLot.shareEmailLabel')}
						aria-label={t('publicLot.shareEmailLabel')}
						value={email}
						onChange={(event) => {
							setEmail(event.target.value);
							setResult(null);
						}}
					/>
					<button
						type="submit"
						className="demo-btn demo-btn--primary"
						disabled={email.trim() === ''}
					>
						{t('publicLot.shareSend')}
					</button>
				</div>
				{result?.kind === 'sent' && (
					<p className="demo-alert demo-alert--info" role="status">
						{sim.shareSimulated.replace('{{email}}', result.email)}
					</p>
				)}
				{result?.kind === 'invalid' && (
					<p className="demo-alert demo-alert--error" role="alert">
						{t('publicLot.shareEmailInvalid')}
					</p>
				)}
			</form>
		</dialog>
	);
}

function LotInformation({ strings: { t, sim } }: { strings: DemoStrings }) {
	const fields: [string, string][] = [
		[t('publicLot.reference'), LOT.reference],
		[t('publicLot.exporter'), LOT.exporter],
		[t('publicLot.quantity'), LOT.quantity],
		[t('publicLot.price'), LOT.price],
		[t('publicLot.arrivalCountry'), sim.countries[LOT.arrivalCountry]],
	];

	return (
		<section className="demo-panel demo-panel--padded">
			<h2 className="demo-h6">{t('publicLot.batchInformation')}</h2>
			<p className="demo-caption demo-lot-info__hint">
				{t('publicLot.batchInformationHint')}
			</p>
			<dl className="demo-fields">
				{fields.map(([label, value]) => (
					<div key={label}>
						<dt className="demo-caption">{label}</dt>
						<dd className="demo-strong">{value}</dd>
					</div>
				))}
			</dl>
		</section>
	);
}

function Statistics({
	strings: { t },
	compliance,
	counts,
	active,
	onToggle,
}: {
	strings: DemoStrings;
	compliance: ProducerCompliance[];
	counts: Record<ProducerFilter, number>;
	active: ProducerFilter | null;
	onToggle: (filter: ProducerFilter) => void;
}) {
	const valid = compliance.reduce((sum, p) => sum + p.documentsValid, 0);
	const total = compliance.reduce((sum, p) => sum + p.documentsTotal, 0);
	const parcels = compliance.flatMap((p) => p.parcels);
	const byRisk = Object.fromEntries(
		PARCEL_RISKS.map((risk) => [
			risk,
			parcels.filter((parcel) => parcel.risk === risk).length,
		]),
	) as Record<Risk, number>;
	const percent = (value: number, of: number) =>
		of > 0
			? t('compliance.stat_percent', {
					percent: Math.round((value / of) * 100),
				})
			: '—';

	const chip = (filter: ProducerFilter) => (
		<button
			type="button"
			aria-pressed={active === filter}
			disabled={counts[filter] === 0 && active !== filter}
			onClick={() => onToggle(filter)}
			className={`demo-filter-chip demo-filter-chip--${filter}${active === filter ? ' is-active' : ''}`}
		>
			<FilterIcon />
			{t(`compliance.filter.${filter}`)}
			<span className="demo-filter-chip__count">{counts[filter]}</span>
			{active === filter && <CloseIcon />}
		</button>
	);

	return (
		<div className="demo-stats">
			<div className="demo-stat">
				<span className="demo-stat__label">
					{t('compliance.tile_documents')}
					<span
						className="demo-stat__info"
						role="img"
						aria-label={t('compliance.tile_documents_info')}
						title={t('compliance.tile_documents_info')}
					>
						<InfoIcon />
					</span>
				</span>
				<span className="demo-stat__value">
					<strong>{percent(valid, total)}</strong>
					<span>{t('compliance.stat_documents_count', { valid, total })}</span>
				</span>
				<div className="demo-stat__bar">
					<div
						className="demo-tone-bg--low"
						style={{ width: `${total > 0 ? (valid / total) * 100 : 0}%` }}
					/>
				</div>
				<div className="demo-stat__chips">{chip('incompleteDocuments')}</div>
			</div>
			<div className="demo-stat">
				<span className="demo-stat__label">{t('compliance.tile_parcels')}</span>
				<span className="demo-stat__value">
					<strong>{percent(byRisk.low, parcels.length)}</strong>
					<span>
						{t('compliance.stat_parcels_count', {
							low: byRisk.low,
							total: parcels.length,
						})}
					</span>
				</span>
				<div className="demo-stat__bar">
					{parcels.length > 0 &&
						PARCEL_RISKS.map((risk) => (
							<div
								key={risk}
								className={`demo-tone-bg--${risk}`}
								style={{ width: `${(byRisk[risk] / parcels.length) * 100}%` }}
							/>
						))}
				</div>
				<div className="demo-stat__legend">
					{PARCEL_RISKS.map((risk) => (
						<span key={risk}>
							<i className={`demo-tone-bg--${risk}`} />
							{riskLabel(t, risk)} {byRisk[risk]}
						</span>
					))}
				</div>
				<div className="demo-stat__chips">
					{chip('highRisk')}
					{chip('mediumRisk')}
				</div>
			</div>
		</div>
	);
}

function AiPlaceholder({ strings: { t } }: { strings: DemoStrings }) {
	return (
		<section className="demo-ai" aria-disabled="true">
			<SparkleIcon className="demo-ai__icon" />
			<div className="demo-ai__text">
				<div className="demo-ai__title">
					<strong>{t('compliance.ai_title')}</strong>
					<span className="demo-ai__badge">{t('compliance.ai_badge')}</span>
					<span className="demo-caption">{t('compliance.ai_soon')}</span>
				</div>
				<p className="demo-caption">{t('compliance.ai_description')}</p>
			</div>
			<button
				type="button"
				className="demo-btn demo-btn--outlined demo-btn--sm"
				disabled
			>
				<SparkleIcon />
				{t('compliance.ai_button')}
			</button>
		</section>
	);
}

function Tone({ tone, children }: { tone: string; children: ReactNode }) {
	return <span className={`demo-tone demo-tone--${tone}`}>{children}</span>;
}

const DOC_TONE: Record<DocStatus, string> = {
	Valid: 'low',
	Permanent: 'low',
	Missing: 'incomplete',
	Expired: 'high',
	NotApplicable: 'unknown',
};

function ProducersTable({
	strings,
	lang,
	producers,
	selectedParcelId,
	onSelectParcel,
	onNotInSim,
}: {
	strings: DemoStrings;
	lang: LangCode;
	producers: ProducerCompliance[];
	selectedParcelId: string | null;
	onSelectParcel: (id: string) => void;
	onNotInSim: () => void;
}) {
	const { t, sim } = strings;
	const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
	const toggle = (id: string) =>
		setExpanded((previous) => {
			const next = new Set(previous);
			if (!next.delete(id)) next.add(id);
			return next;
		});
	const formatArea = (hectares: number) =>
		`${hectares.toLocaleString(lang, { maximumFractionDigits: 1 })} ha`;

	return (
		<div className="demo-table-wrap">
			<table className="demo-ptable">
				<thead>
					<tr>
						<th aria-hidden="true" />
						<th>{t('compliance.col_producer')}</th>
						<th>{t('publicLot.colLocation')}</th>
						<th>{t('compliance.col_declared_product')}</th>
						<th>{t('compliance.col_production')}</th>
						<th className="is-num">{t('compliance.col_parcels')}</th>
						<th className="is-num">{t('compliance.col_area')}</th>
						<th className="is-num">
							{t('compliance.col_applicable_documents')}
						</th>
						<th>{t('compliance.col_risk')}</th>
					</tr>
				</thead>
				<tbody>
					{producers.map((entry) => {
						const { producer, parcels } = entry;
						const open = expanded.has(producer.id);
						const communes = [...new Set(parcels.map((p) => p.commune))];
						const area = parcels.reduce((sum, p) => sum + p.areaHectares, 0);
						return (
							<Fragment key={producer.id}>
								<tr
									className={`demo-ptable__row${open ? ' is-open' : ''}`}
									onClick={() => toggle(producer.id)}
								>
									<td>
										<button
											type="button"
											className="demo-ptable__toggle"
											aria-label={producer.name}
											aria-expanded={open}
											onClick={(event) => {
												event.stopPropagation();
												toggle(producer.id);
											}}
										>
											<ChevronRight />
										</button>
									</td>
									<td className="demo-strong">{producer.name}</td>
									<td>
										<span className="demo-block">{communes.join(', ')}</span>
										<span className="demo-block demo-caption">
											{sim.countries[producer.country]}
										</span>
									</td>
									<td>{sim.cocoa}</td>
									<td className="demo-nowrap">
										{iso(producer.originLot.productionStart)} –{' '}
										{iso(producer.originLot.productionEnd)}
									</td>
									<td className="is-num">{parcels.length}</td>
									<td className="is-num demo-nowrap">{formatArea(area)}</td>
									<td className="is-num">
										{entry.documentsValid}/{entry.documentsTotal}
									</td>
									<td>
										{entry.risk ? (
											<Tone tone={entry.risk}>{riskLabel(t, entry.risk)}</Tone>
										) : (
											'—'
										)}
									</td>
								</tr>
								{open && (
									<tr className="demo-ptable__detail">
										<td aria-hidden="true" />
										<td colSpan={8}>
											<div className="demo-detail">
												<div>
													<h4 className="demo-detail__title">
														{t('compliance.origin_lots_title')}
													</h4>
													<ul className="demo-detail__list">
														<li className="demo-detail__item">
															<span className="demo-block demo-strong">
																{producer.originLot.reference}
															</span>
															<span className="demo-block demo-caption">
																{sim.cocoa} · {producer.originLot.quantity} ·{' '}
																{iso(producer.originLot.productionStart)} –{' '}
																{iso(producer.originLot.productionEnd)}
															</span>
														</li>
													</ul>
												</div>
												<div>
													<h4 className="demo-detail__title">
														{t('compliance.parcels_title')}
													</h4>
													<ul className="demo-detail__list">
														{parcels.map((parcel) => {
															const label = t('publicLot.parcelOrdinal', {
																n: PARCELS.indexOf(parcel) + 1,
															});
															const center = ringCenter(parcel.ring);
															const selected = parcel.id === selectedParcelId;
															return (
																<li
																	key={parcel.id}
																	className={`demo-detail__item demo-parcel${selected ? ' is-selected' : ''}`}
																>
																	<button
																		type="button"
																		className="demo-parcel__main"
																		aria-pressed={selected}
																		onClick={() => onSelectParcel(parcel.id)}
																	>
																		<span className="demo-parcel__text">
																			<span className="demo-block demo-ellipsis">
																				{label} ·{' '}
																				{parcel.areaHectares.toFixed(1)} ha ·{' '}
																				{parcel.commune}
																			</span>
																			<span className="demo-block demo-mono">
																				{t('publicLot.parcelCentroid', {
																					lat: center.lat.toFixed(5),
																					lng: center.lng.toFixed(5),
																				})}
																			</span>
																		</span>
																		<Tone tone={parcel.risk}>
																			{riskLabel(t, parcel.risk)}
																		</Tone>
																	</button>
																	<button
																		type="button"
																		className="demo-icon-btn demo-icon-btn--sm"
																		aria-label={t(
																			'publicLot.downloadShapefile',
																			{ label },
																		)}
																		title={t('publicLot.downloadShapefile', {
																			label,
																		})}
																		onClick={onNotInSim}
																	>
																		<DownloadIcon />
																	</button>
																</li>
															);
														})}
													</ul>
												</div>
												<DocumentsBlock
													strings={strings}
													entry={entry}
													onNotInSim={onNotInSim}
												/>
											</div>
										</td>
									</tr>
								)}
							</Fragment>
						);
					})}
				</tbody>
			</table>
		</div>
	);
}

function DocumentsBlock({
	strings: { t, sim },
	entry,
	onNotInSim,
}: {
	strings: DemoStrings;
	entry: ProducerCompliance;
	onNotInSim: () => void;
}) {
	const [showAll, setShowAll] = useState(false);
	const isGap = (d: ComplianceDoc) =>
		d.status === 'Missing' || d.status === 'Expired';
	const hasGap = entry.documents.some(isGap);
	const visible = entry.documents
		.filter((d) => showAll || isGap(d))
		.sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status]);

	const note = (d: ComplianceDoc): string => {
		switch (d.status) {
			case 'Missing':
				return t('compliance.reason.DocumentMissing');
			case 'Expired':
				return t('compliance.reason.DocumentExpiredBeforePeriodEnd', {
					validUntil: d.validUntil ? iso(d.validUntil) : '—',
					periodEnd: iso(entry.producer.originLot.productionEnd),
				});
			case 'NotApplicable':
				return t('compliance.doc_not_applicable_note');
			default:
				return d.validUntil
					? `${oneYearBefore(d.validUntil)} → ${iso(d.validUntil)}`
					: '';
		}
	};

	return (
		<div className="demo-docs">
			<h4 className="demo-detail__title">{t('compliance.documents_title')}</h4>
			{visible.length > 0 && (
				<>
					<span className="demo-block demo-caption demo-docs__grid">
						{t('compliance.grid_group', {
							grid: `${sim.cocoa} · ${sim.countries[entry.producer.country]}`,
						})}
					</span>
					<ul className="demo-detail__list">
						{visible.map((d) => (
							<li key={d.key} className="demo-detail__item demo-doc">
								<span className="demo-doc__text">
									<span className="demo-block">
										{d.number} {d.title}
									</span>
									{note(d) && (
										<span className="demo-block demo-caption">{note(d)}</span>
									)}
								</span>
								<span className="demo-doc__side">
									<Tone tone={DOC_TONE[d.status]}>
										{t(`compliance.docStatus.${d.status}`)}
									</Tone>
									{d.file && (
										<button
											type="button"
											className="demo-icon-btn demo-icon-btn--sm"
											aria-label={t('compliance.document_preview', {
												title: d.title,
											})}
											title={t('compliance.document_preview', {
												title: d.title,
											})}
											onClick={onNotInSim}
										>
											<EyeIcon />
										</button>
									)}
								</span>
							</li>
						))}
					</ul>
				</>
			)}
			{!hasGap && !showAll && (
				<p className="demo-caption demo-docs__ok">
					{t('compliance.documents_all_valid', {
						count: entry.documentsTotal,
					})}
				</p>
			)}
			{entry.documents.some((d) => !isGap(d)) && (
				<button
					type="button"
					className="demo-link-btn"
					aria-expanded={showAll}
					onClick={() => setShowAll((previous) => !previous)}
				>
					{showAll
						? t('compliance.documents_show_less')
						: t('compliance.documents_show_all')}
				</button>
			)}
		</div>
	);
}

// --- Icônes (tracés simplifiés des Material Icons de l'app) ------------------------

function Svg({ children }: { children: ReactNode }) {
	return (
		<svg
			className="demo-svg"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			{children}
		</svg>
	);
}

const ShareIcon = () => (
	<Svg>
		<circle cx="18" cy="5" r="3" />
		<circle cx="6" cy="12" r="3" />
		<circle cx="18" cy="19" r="3" />
		<path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
	</Svg>
);
const DownloadIcon = () => (
	<Svg>
		<path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
	</Svg>
);
const CloseIcon = () => (
	<Svg>
		<path d="M6 6l12 12M18 6L6 18" />
	</Svg>
);
const CopyIcon = () => (
	<Svg>
		<rect x="9" y="9" width="11" height="11" rx="2" />
		<path d="M5 15V5a2 2 0 0 1 2-2h8" />
	</Svg>
);
const FilterIcon = () => (
	<Svg>
		<path d="M4 5h16l-6 7.5V19l-4-2v-4.5z" />
	</Svg>
);
const InfoIcon = () => (
	<Svg>
		<circle cx="12" cy="12" r="9" />
		<path d="M12 11v5M12 8h.01" />
	</Svg>
);
const EyeIcon = () => (
	<Svg>
		<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
		<circle cx="12" cy="12" r="3" />
	</Svg>
);
const ChevronRight = () => (
	<Svg>
		<path d="M9 6l6 6-6 6" />
	</Svg>
);
const SparkleIcon = ({ className }: { className?: string }) => (
	<svg
		className={className ?? 'demo-svg'}
		viewBox="0 0 24 24"
		fill="currentColor"
		aria-hidden="true"
	>
		<path d="M10 3l1.9 5.1L17 10l-5.1 1.9L10 17l-1.9-5.1L3 10l5.1-1.9zM18 14l.9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9zM18 2l.7 1.3L20 4l-1.3.7L18 6l-.7-1.3L16 4l1.3-.7z" />
	</svg>
);

export function Chevron() {
	return (
		<svg
			className="demo-chevron"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M6 9l6 6 6-6" />
		</svg>
	);
}

export function RiskChip({
	risk,
	strings,
}: {
	risk: Risk;
	strings: DemoStrings;
}) {
	const { t } = strings;
	const label =
		risk === 'high'
			? t('deforestation.riskHigh')
			: risk === 'medium'
				? t('deforestation.riskMedium')
				: risk === 'low'
					? t('deforestation.riskLow')
					: t('deforestation.riskUnknown');
	return (
		<span className={`demo-chip demo-chip--sm demo-risk demo-risk--${risk}`}>
			{label}
		</span>
	);
}
