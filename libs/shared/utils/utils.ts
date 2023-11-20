import { API } from "aws-amplify";

export const filterCategories = async (inputValue: any) => {
    let filter:any;
    if (inputValue.length !== 0) {
        filter = {
            or: [
                {
                    name: {
                        wildcard: "*" + inputValue + "*",
                    },
                },
                {
                    name: {
                        matchPhrasePrefix: inputValue,
                    },
                },
            ],
        };
    }

    let res: any = await API.graphql({
        query: searchProductCategories,
        variables: {
            filter: filter,
        },
    });
    let values = res.data.searchProductCategories.items.map((item: any) => {
        return { label: item.name, value: item.id };
    });
    return values;
};


export const handleSearchCategories: any = (inputValue: any) =>
    new Promise((resolve) => {
        setTimeout(() => {
            resolve(filterCategories(inputValue));
        }, 1000);
    });


export const selectColor = (theme:any) => ({
    ...theme,
    colors: {
        ...theme.colors,
        primary25: "#f0f0f0",
        primary: "#00000",
    },
    })

const searchProductCategories = /* GraphQL */ `query SearchProductCategories(
$filter: SearchableProductCategoryFilterInput
$sort: [SearchableProductCategorySortInput]
$limit: Int
$nextToken: String
$from: Int
$aggregates: [SearchableProductCategoryAggregationInput]
) {
searchProductCategories(
    filter: $filter
    sort: $sort
    limit: $limit
    nextToken: $nextToken
    from: $from
    aggregates: $aggregates
) {
    items {
    id
    name
    }
}
}
`