/** Only explicit, authenticated READ requests to private Aqua data.
 * Independent of care RAG and public helpdesk. No caller can select a
 * userId or supply a bearer token; apiRequest reads the real auth session.
 * Never transform this data into an unrestricted LLM prompt. */
import {apiRequest} from '../../services/api/api-client';

export type AquaPrivateAssistantQuery=
 | {scope:'tanks'}
 | {scope:'tank_livestock';aquariumId:string}
 | {scope:'favorites_count'};
type Tank={id:string;name:string};
type Item={speciesCatalogKey:string;quantity:number};
export type AquaPrivateAssistantAnswer=
 | {scope:'tanks';source:'authenticated_user_data';answer:string;
    tankCount:number;tanks:Tank[]}
 | {scope:'tank_livestock';source:'authenticated_user_data';answer:string;
    aquariumId:string;aquariumName:string;speciesCount:number;
    livestockCount:number;items:Item[]}
 | {scope:'favorites_count';source:'authenticated_user_data';answer:string;
    speciesFavoritesCount:number;careFavoritesCount:number};

/** Caller is never allowed to pass username or owner id.
 * The server derives ownership from verified Supabase auth.getUser. */
export const readAquaPrivateAssistantData=async(
 query:AquaPrivateAssistantQuery,signal?:AbortSignal
):Promise<AquaPrivateAssistantAnswer>=>{
 const params=new URLSearchParams({scope:query.scope});
 if(query.scope==='tank_livestock')params.set('aquariumId',query.aquariumId);
 return apiRequest<AquaPrivateAssistantAnswer>(
  '/aquarium-qa/my-data?'+params.toString(),
  {method:'GET',authenticated:true,signal,cache:'no-store'});
};
