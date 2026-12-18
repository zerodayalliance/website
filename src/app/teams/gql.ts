import { gql } from "graphql-request";

const teamCollectionFields = `
  total
  skip
  limit
  items {
    _id
    id
    name
    linkedFrom {
      entryCollection(limit: 5) {
        items {
          sys {
            id
          }
        }
      }
    }
    membersCollection(limit: 15) {
      total
      skip
      limit
      items {
        _id
        uid
        name
        role
        bio
        linkedin
        github
        twitter
        threads
        instagram
        facebook
        website
        email
        pfp {
          title
          description
          contentType
          size
          url
          width
          height
        }
      }
    }
  }
`;

export const GetTeams = gql`
  query TenuresCollection {
    tenuresCollection(limit: 15) {
      total
      skip
      limit
      items {
        _id
        sys {
          id
        }
        id
        name
        slug
      }
    }
    teams202425Collection(limit: 15) {
      ${teamCollectionFields}
    }
    teams202526Collection(limit: 15) {
      ${teamCollectionFields}
    }
    teams202627Collection(limit: 15) {
      ${teamCollectionFields}
    }
  }
`;
