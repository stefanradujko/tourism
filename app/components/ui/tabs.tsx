import { Variable } from '@/app/lib/utils'

export default function Tabs({ tabs, selected }: { tabs: string[], selected: Variable<string> }) {
    return (
        <div className='flex gap-2'>
            {tabs.map(tab =>
                <button
                    key={tab}
                    type='button'
                    onClick={() => selected.set(tab)}
                    className={`px-5 py-3 rounded hover:scale-105 font-semibold transition-all duration-100 ease-out ${selected.get == tab ? 'text-primary bg-white shadow' : 'text-faint bg-secondary hover:text-primary'}`}
                >
                    {tab}
                </button>
            )}
        </div>
    )
}