import type { Block, Collection, FormattedDate, PropertyMap, RecordValues, User } from 'notion-types';
import { getTextContent, getDateValue } from 'notion-utils';
import { createNotionApi } from './api';

type PageProperties = {
    id: string;
    date?: Partial<FormattedDate>;
    [key: string]: unknown;
};

type GetPageProperties = (
    id: string,
    block: Record<string, { value: Block }>,
    schema: Collection['schema'] | undefined,
    authToken?: string
) => Promise<PageProperties | null>;

// getUsers may include this map alongside the SDK's declared results.
type UserResponse = RecordValues<User> & {
    recordMapWithRoles?: { notion_user?: Record<string, { value?: User }> };
};

// Simple implementation of mapImageUrl if import fails
const mapImageUrl = (url: string) => {
    if (!url) {
        return null;
    }

    if (url.startsWith('data:')) {
        return url;
    }

    if (url.startsWith('/')) {
        return `https://www.notion.so${url}`;
    }

    return url;
};

const getPageProperties: GetPageProperties = async (id, block, schema) => {
    const page = block?.[id]?.value;
    if (!schema || !page) return null;
    const api = createNotionApi();
    const rawProperties = Object.entries<PropertyMap[string]>(page.properties ?? {});
    const excludeProperties = ['date', 'select', 'multi_select', 'person'];
    const properties: PageProperties = { id };

    for (let i = 0; i < rawProperties.length; i++) {
        const [key, val] = rawProperties[i];
        if (schema[key]?.type && !excludeProperties.includes(schema[key].type)) {
            properties[schema[key].name] = getTextContent(val);
        } else {
            switch (schema[key]?.type) {
                case 'date': {
                    const dateProperty: Partial<FormattedDate> | null = getDateValue(val);
                    if (!dateProperty) break;
                    delete dateProperty.type;
                    properties[schema[key].name] = dateProperty;
                    break;
                }
                case 'select':
                case 'multi_select': {
                    const selects = getTextContent(val);
                    if (selects[0]?.length) {
                        properties[schema[key].name] = selects.split(',');
                    }
                    break;
                }
                case 'person': {
                    const rawUsers = val.flat();
                    const users = [];
                    for (let i = 0; i < rawUsers.length; i++) {
                        const userId = rawUsers[i]?.[0];
                        if (Array.isArray(userId) && userId[0] === 'u' && userId[1]) {
                            const res: UserResponse = await api.getUsers(userId);
                            const resValue = res?.recordMapWithRoles?.notion_user?.[userId[1]]?.value;
                            const user = {
                                id: resValue?.id,
                                first_name: resValue?.given_name,
                                last_name: resValue?.family_name,
                                profile_photo: resValue?.profile_photo
                            };
                            users.push(user);
                        }
                    }
                    properties[schema[key].name] = users;
                    break;
                }
                default:
                    break;
            }
        }
    }

    // Get the cover image from the block
    function getPostCover(pageCover?: string) {
        if (pageCover && pageCover.startsWith('/')) {
            return 'https://www.notion.so' + pageCover;
        } else if (pageCover && pageCover.startsWith('http')) {
            return mapImageUrl(pageCover);
        } else {
            // Default cover is currently undefined in siteConfig type but optional
            return null;
        }
    }

    properties.page_cover = getPostCover(page.format?.page_cover);
    delete properties.content;
    return properties;
};

export default getPageProperties;
