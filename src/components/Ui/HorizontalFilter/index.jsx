import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { FaChevronDown, FaTimes, FaUndo } from 'react-icons/fa';
import InputRange from 'react-input-range';
import 'react-input-range/lib/css/index.css';
import languageData from '../../../lib/lang.config.json';
import { useRTLContext } from '../../RTLProvider';
import {
    FilterWrapper,
    MainFilterBar,
    FilterCategory,
    CategoryButton,
    OptionsArea,
    PriceRangeWrapper,
    CheckboxList,
    CheckboxItem,
    CompanyLogo,
    ActiveFiltersArea,
    FilterChip,
    ClearAllButton
} from './HorizontalFilter.styles';

const COMPANY_API = `${process.env.REACT_APP_API_MODULE_DOMAIN}/company`;
const COMPANY_LOGO_BASE = process.env.REACT_APP_API_MODULE_DOMAIN
    ? process.env.REACT_APP_API_MODULE_DOMAIN.replace('/modules/api/v1', '') + '/public/'
    : '';

const STATIC_BUS_TYPES = [
    "Hiace new design",
    "Hiace old design",
    "Coaster",
    "Double decker bus",
    "Mani bus (33)",
    "Normal bus",
];
const STATIC_CATEGORY_TYPES = ["Elite", "Business", "VIP", "Economy", "Luxury"];

const BUS_TYPE_LANG_KEYS = {
    "Hiace new design": "side_bar_bus_type_hiace_new",
    "Hiace old design": "side_bar_bus_type_hiace_old",
    "Coaster": "side_bar_bus_type_coaster",
    "Double decker bus": "side_bar_bus_type_double_decker",
    "Mani bus (33)": "side_bar_bus_type_mani",
    "Normal bus": "side_bar_bus_type_normal",
};

const CATEGORY_TYPE_LANG_KEYS = {
    "Elite": "side_bar_category_elite",
    "Business": "side_bar_category_business",
    "VIP": "side_bar_category_vip",
    "Economy": "side_bar_category_economy",
    "Luxury": "side_bar_category_luxury",
};

const HorizontalFilter = ({
    rangeValue,
    setRangeValue,
    busLists,
    setFilterBus
}) => {
    const { webSettingData } = useSelector((state) => state.busLists);
    const { isRTL } = useRTLContext();
    const [openDropdown, setOpenDropdown] = useState(null);
    const [companyList, setCompanyList] = useState([]);

    const [selectedCompanies, setSelectedCompanies] = useState([]);
    const [selectedBusTypes, setSelectedBusTypes] = useState([]);
    const [selectedCategories, setSelectedCategories] = useState([]);

    const dropdownRef = useRef(null);

    useEffect(() => {
        fetch(COMPANY_API)
            .then((res) => res.json())
            .then((result) => {
                const filteredCompanies = (result?.companyList || []).filter(
                    (company) => company.status !== 0 && company.status !== "0"
                );
                setCompanyList(filteredCompanies);
            })
            .catch((error) => {
                console.error("Error loading companies:", error);
                setCompanyList([]);
            });

        // Close dropdown on outside click
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setOpenDropdown(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Filtering logic moved from SideBar
    useEffect(() => {
        if (!busLists || !Array.isArray(busLists)) return;

        let filtered = busLists;

        if (selectedCompanies.length > 0) {
            filtered = filtered.filter((bus) =>
                selectedCompanies.includes(bus.companyId.toString())
            );
        }

        if (selectedBusTypes.length > 0) {
            filtered = filtered.filter((bus) =>
                selectedBusTypes.includes(bus.trip_bus_types)
            );
        }

        if (selectedCategories.length > 0) {
            filtered = filtered.filter((bus) =>
                selectedCategories.includes(bus.trip_category)
            );
        }

        filtered = filtered.filter(
            (bus) =>
                bus.adult_fair >= rangeValue.min && bus.adult_fair <= rangeValue.max
        );

        setFilterBus(filtered);
    }, [selectedCompanies, selectedBusTypes, selectedCategories, rangeValue, busLists, setFilterBus]);

    const toggleDropdown = (name) => {
        setOpenDropdown(openDropdown === name ? null : name);
    };

    const handleCheckboxChange = (value, state, setState) => {
        setState(prev =>
            prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
        );
    };

    const resetFilters = () => {
        setSelectedCompanies([]);
        setSelectedBusTypes([]);
        setSelectedCategories([]);
        // Optionally reset price range if needed, or keep it
    };

    const removeFilter = (value, state, setState) => {
        setState(prev => prev.filter(v => v !== value));
    };

    const getCompanyLogo = (company) => {
        if (company.logo) {
            return <img src={COMPANY_LOGO_BASE + company.logo} alt={company.name} />;
        }
        return <span>{company.name?.substring(0, 2).toUpperCase()}</span>;
    };

    const hasActiveFilters =
        selectedCompanies.length > 0 ||
        selectedBusTypes.length > 0 ||
        selectedCategories.length > 0;

    return (
        <FilterWrapper isRTL={isRTL} ref={dropdownRef}>
            <MainFilterBar>
                {/* Price Range Dropdown */}
                <FilterCategory>
                    <CategoryButton
                        onClick={() => toggleDropdown('price')}
                        isOpen={openDropdown === 'price'}
                        active={rangeValue.min > 100 || rangeValue.max < 10000}
                    >
                        {languageData?.side_bar_price_range_start?.[webSettingData?.language] || "Price Range"}
                        <FaChevronDown size={10} />
                    </CategoryButton>
                </FilterCategory>

                {/* Company Dropdown */}
                <FilterCategory>
                    <CategoryButton
                        onClick={() => toggleDropdown('company')}
                        isOpen={openDropdown === 'company'}
                        active={selectedCompanies.length > 0}
                    >
                        {languageData?.side_bar_company_name_title?.[webSettingData?.language] || "Company"}
                        {selectedCompanies.length > 0 && ` (${selectedCompanies.length})`}
                        <FaChevronDown size={10} />
                    </CategoryButton>
                </FilterCategory>

                {/* Bus Type Dropdown */}
                <FilterCategory>
                    <CategoryButton
                        onClick={() => toggleDropdown('busType')}
                        isOpen={openDropdown === 'busType'}
                        active={selectedBusTypes.length > 0}
                    >
                        {languageData?.side_bar_bus_types_title?.[webSettingData?.language] || "Bus Type"}
                        {selectedBusTypes.length > 0 && ` (${selectedBusTypes.length})`}
                        <FaChevronDown size={10} />
                    </CategoryButton>
                </FilterCategory>

                {/* Category Dropdown */}
                <FilterCategory>
                    <CategoryButton
                        onClick={() => toggleDropdown('category')}
                        isOpen={openDropdown === 'category'}
                        active={selectedCategories.length > 0}
                    >
                        {languageData?.side_bar_category_type_title?.[webSettingData?.language] || "Category"}
                        {selectedCategories.length > 0 && ` (${selectedCategories.length})`}
                        <FaChevronDown size={10} />
                    </CategoryButton>
                </FilterCategory>
            </MainFilterBar>

            {/* Inline Options Area */}
            {openDropdown && (
                <OptionsArea isRTL={isRTL}>
                    {openDropdown === 'price' && (
                        <PriceRangeWrapper>
                            <InputRange
                                maxValue={10000}
                                minValue={0}
                                formatLabel={(value) => `${webSettingData?.currency_code || 'EGP'} ${value}`}
                                value={rangeValue}
                                onChange={(value) => setRangeValue(value)}
                            />
                        </PriceRangeWrapper>
                    )}

                    {openDropdown === 'company' && (
                        <CheckboxList>
                            {companyList.map(company => (
                                <CheckboxItem key={company.id}>
                                    <input
                                        type="checkbox"
                                        id={`comp-${company.id}`}
                                        checked={selectedCompanies.includes(company.id.toString())}
                                        onChange={() => handleCheckboxChange(company.id.toString(), selectedCompanies, setSelectedCompanies)}
                                    />
                                    <label htmlFor={`comp-${company.id}`}>
                                        <CompanyLogo>{getCompanyLogo(company)}</CompanyLogo>
                                        {company.name}
                                    </label>
                                </CheckboxItem>
                            ))}
                        </CheckboxList>
                    )}

                    {openDropdown === 'busType' && (
                        <CheckboxList>
                            {STATIC_BUS_TYPES.map(type => (
                                <CheckboxItem key={type}>
                                    <input
                                        type="checkbox"
                                        id={`type-${type}`}
                                        checked={selectedBusTypes.includes(type)}
                                        onChange={() => handleCheckboxChange(type, selectedBusTypes, setSelectedBusTypes)}
                                    />
                                    <label htmlFor={`type-${type}`}>
                                        {languageData?.[BUS_TYPE_LANG_KEYS[type]]?.[webSettingData?.language] || type}
                                    </label>
                                </CheckboxItem>
                            ))}
                        </CheckboxList>
                    )}

                    {openDropdown === 'category' && (
                        <CheckboxList>
                            {STATIC_CATEGORY_TYPES.map(cat => (
                                <CheckboxItem key={cat}>
                                    <input
                                        type="checkbox"
                                        id={`cat-${cat}`}
                                        checked={selectedCategories.includes(cat)}
                                        onChange={() => handleCheckboxChange(cat, selectedCategories, setSelectedCategories)}
                                    />
                                    <label htmlFor={`cat-${cat}`}>
                                        {languageData?.[CATEGORY_TYPE_LANG_KEYS[cat]]?.[webSettingData?.language] || cat}
                                    </label>
                                </CheckboxItem>
                            ))}
                        </CheckboxList>
                    )}
                </OptionsArea>
            )}

            {/* Active Filter Chips */}
            {hasActiveFilters && (
                <ActiveFiltersArea>
                    {selectedCompanies.map(id => {
                        const company = companyList.find(c => c.id.toString() === id);
                        return (
                            <FilterChip key={`chip-comp-${id}`}>
                                {company?.name || id}
                                <FaTimes onClick={() => removeFilter(id, selectedCompanies, setSelectedCompanies)} />
                            </FilterChip>
                        );
                    })}
                    {selectedBusTypes.map(type => (
                        <FilterChip key={`chip-type-${type}`}>
                            {languageData?.[BUS_TYPE_LANG_KEYS[type]]?.[webSettingData?.language] || type}
                            <FaTimes onClick={() => removeFilter(type, selectedBusTypes, setSelectedBusTypes)} />
                        </FilterChip>
                    ))}
                    {selectedCategories.map(cat => (
                        <FilterChip key={`chip-cat-${cat}`}>
                            {languageData?.[CATEGORY_TYPE_LANG_KEYS[cat]]?.[webSettingData?.language] || cat}
                            <FaTimes onClick={() => removeFilter(cat, selectedCategories, setSelectedCategories)} />
                        </FilterChip>
                    ))}
                    <ClearAllButton onClick={resetFilters}>
                        <FaUndo size={12} style={{ marginRight: 4 }} />
                        {languageData?.booking_page_filters_reset_btn?.[webSettingData?.language] || "Clear All"}
                    </ClearAllButton>
                </ActiveFiltersArea>
            )}
        </FilterWrapper>
    );
};

export default HorizontalFilter;
