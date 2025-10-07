import admin from 'firebase-admin';
import { ServiceAccount } from 'firebase-admin';
import dotenv from 'dotenv';

// Load environment variables first
dotenv.config();

// Initialize Firebase Admin SDK
const initializeFirebase = () => {
  if (admin.apps.length === 0) {
    // Check if we have proper Firebase credentials
    if (process.env.FIREBASE_PROJECT_ID && 
        process.env.FIREBASE_PRIVATE_KEY && 
        !process.env.FIREBASE_PRIVATE_KEY.includes('your_private_key_here') &&
        process.env.FIREBASE_CLIENT_EMAIL) {
      
      console.log('Initializing Firebase with real credentials for project:', process.env.FIREBASE_PROJECT_ID);
      
      // Initialize with service account credentials
      const serviceAccount: ServiceAccount = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      };

      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: process.env.FIREBASE_PROJECT_ID,
      });
    } else {
      console.log('Firebase credentials not properly configured. Using mock initialization for development.');
      console.log('Missing credentials:', {
        projectId: !!process.env.FIREBASE_PROJECT_ID,
        privateKey: !!process.env.FIREBASE_PRIVATE_KEY,
        clientEmail: !!process.env.FIREBASE_CLIENT_EMAIL
      });
      // Initialize with minimal config for mock usage
      admin.initializeApp({
        projectId: 'mock-project',
      });
    }
  }
};

// Mock Firestore for development
class MockFirestore {
  private collections = new Map<string, Map<string, any>>();

  collection(name: string) {
    if (!this.collections.has(name)) {
      this.collections.set(name, new Map());
    }
    
    return {
      doc: (id?: string) => {
        const docId = id || this.generateId();
        return {
          id: docId,
          set: async (data: any) => {
            this.collections.get(name)!.set(docId, { ...data, id: docId });
            return Promise.resolve();
          },
          get: async () => {
            const data = this.collections.get(name)!.get(docId);
            return {
              exists: !!data,
              data: () => data
            };
          },
          update: async (data: any) => {
            const existing = this.collections.get(name)!.get(docId);
            if (existing) {
              this.collections.get(name)!.set(docId, { ...existing, ...data });
            }
            return Promise.resolve();
          },
          delete: async () => {
            this.collections.get(name)!.delete(docId);
            return Promise.resolve();
          }
        };
      },
      where: (field: string, operator: string, value: any) => {
        const filteredData = Array.from(this.collections.get(name)!.values()).filter(doc => {
          switch (operator) {
            case '==':
              return doc[field] === value;
            case '!=':
              return doc[field] !== value;
            case '>':
              return doc[field] > value;
            case '>=':
              return doc[field] >= value;
            case '<':
              return doc[field] < value;
            case '<=':
              return doc[field] <= value;
            default:
              return false;
          }
        });

        return {
          where: (field2: string, operator2: string, value2: any) => {
            const doubleFiltered = filteredData.filter(doc => {
              switch (operator2) {
                case '==':
                  return doc[field2] === value2;
                case '!=':
                  return doc[field2] !== value2;
                case '>':
                  return doc[field2] > value2;
                case '>=':
                  return doc[field2] >= value2;
                case '<':
                  return doc[field2] < value2;
                case '<=':
                  return doc[field2] <= value2;
                default:
                  return false;
              }
            });

            return {
              where: (field3: string, operator3: string, value3: any) => {
                const tripleFiltered = doubleFiltered.filter(doc => {
                  switch (operator3) {
                    case '==':
                      return doc[field3] === value3;
                    case '!=':
                      return doc[field3] !== value3;
                    case '>':
                      return doc[field3] > value3;
                    case '>=':
                      return doc[field3] >= value3;
                    case '<':
                      return doc[field3] < value3;
                    case '<=':
                      return doc[field3] <= value3;
                    default:
                      return false;
                  }
                });

                return {
                  limit: (num: number) => ({
                    get: async () => ({
                      docs: tripleFiltered.slice(0, num).map(data => ({
                        data: () => data
                      })),
                      empty: tripleFiltered.length === 0,
                      size: Math.min(tripleFiltered.length, num)
                    })
                  }),
                  orderBy: (field: string, direction?: string) => ({
                    limit: (num: number) => ({
                      get: async () => {
                        const sorted = [...tripleFiltered].sort((a, b) => {
                          if (direction === 'desc') {
                            return b[field] - a[field];
                          }
                          return a[field] - b[field];
                        });
                        return {
                          docs: sorted.slice(0, num).map(data => ({
                            data: () => data
                          })),
                          empty: sorted.length === 0,
                          size: Math.min(sorted.length, num)
                        };
                      }
                    }),
                    get: async () => {
                      const sorted = [...tripleFiltered].sort((a, b) => {
                        if (direction === 'desc') {
                          return b[field] - a[field];
                        }
                        return a[field] - b[field];
                      });
                      return {
                        docs: sorted.map(data => ({
                          data: () => data
                        })),
                        empty: sorted.length === 0,
                        size: sorted.length
                      };
                    }
                  }),
                  get: async () => ({
                    docs: tripleFiltered.map(data => ({
                      data: () => data
                    })),
                    empty: tripleFiltered.length === 0,
                    size: tripleFiltered.length
                  })
                };
              },
              limit: (num: number) => ({
                get: async () => ({
                  docs: doubleFiltered.slice(0, num).map(data => ({
                    data: () => data
                  })),
                  empty: doubleFiltered.length === 0,
                  size: Math.min(doubleFiltered.length, num)
                })
              }),
              orderBy: (field: string, direction?: string) => ({
                limit: (num: number) => ({
                  get: async () => {
                    const sorted = [...doubleFiltered].sort((a, b) => {
                      if (direction === 'desc') {
                        return b[field] - a[field];
                      }
                      return a[field] - b[field];
                    });
                    return {
                      docs: sorted.slice(0, num).map(data => ({
                        data: () => data
                      })),
                      empty: sorted.length === 0,
                      size: Math.min(sorted.length, num)
                    };
                  }
                }),
                get: async () => {
                  const sorted = [...doubleFiltered].sort((a, b) => {
                    if (direction === 'desc') {
                      return b[field] - a[field];
                    }
                    return a[field] - b[field];
                  });
                  return {
                    docs: sorted.map(data => ({
                      data: () => data
                    })),
                    empty: sorted.length === 0,
                    size: sorted.length
                  };
                }
              }),
              get: async () => ({
                docs: doubleFiltered.map(data => ({
                  data: () => data
                })),
                empty: doubleFiltered.length === 0,
                size: doubleFiltered.length
              })
            };
          },
          limit: (num: number) => ({
            get: async () => ({
              docs: filteredData.slice(0, num).map(data => ({
                data: () => data
              })),
              empty: filteredData.length === 0,
              size: Math.min(filteredData.length, num)
            })
          }),
          orderBy: (field: string, direction?: string) => ({
            limit: (num: number) => ({
              get: async () => {
                const sorted = [...filteredData].sort((a, b) => {
                  if (direction === 'desc') {
                    return b[field] - a[field];
                  }
                  return a[field] - b[field];
                });
                return {
                  docs: sorted.slice(0, num).map(data => ({
                    data: () => data
                  })),
                  empty: sorted.length === 0,
                  size: Math.min(sorted.length, num)
                };
              }
            }),
            get: async () => {
              const sorted = [...filteredData].sort((a, b) => {
                if (direction === 'desc') {
                  return b[field] - a[field];
                }
                return a[field] - b[field];
              });
              return {
                docs: sorted.map(data => ({
                  data: () => data
                })),
                empty: sorted.length === 0,
                size: sorted.length
              };
            }
          }),
          get: async () => ({
            docs: filteredData.map(data => ({
              data: () => data
            })),
            empty: filteredData.length === 0,
            size: filteredData.length
          })
        };
      },
      limit: (num: number) => ({
        get: async () => ({
          docs: Array.from(this.collections.get(name)!.values()).slice(0, num).map(data => ({
            data: () => data
          })),
          size: Math.min(this.collections.get(name)!.size, num)
        })
      }),
      orderBy: (field: string, direction?: string) => ({
        limit: (num: number) => ({
          get: async () => {
            const allData = Array.from(this.collections.get(name)!.values());
            const sorted = allData.sort((a, b) => {
              if (direction === 'desc') {
                return b[field] - a[field];
              }
              return a[field] - b[field];
            });
            return {
              docs: sorted.slice(0, num).map(data => ({
                data: () => data
              })),
              size: Math.min(sorted.length, num)
            };
          }
        }),
        get: async () => {
          const allData = Array.from(this.collections.get(name)!.values());
          const sorted = allData.sort((a, b) => {
            if (direction === 'desc') {
              return b[field] - a[field];
            }
            return a[field] - b[field];
          });
          return {
            docs: sorted.map(data => ({
              data: () => data
            })),
            size: sorted.length
          };
        }
      }),
      get: async () => ({
        docs: Array.from(this.collections.get(name)!.values()).map(data => ({
          data: () => data
        })),
        size: this.collections.get(name)!.size
      })
    };
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}

// Get Firestore instance
export const getFirestore = () => {
  initializeFirebase();
  
  // Use mock Firestore for development if credentials are not configured
  if (!process.env.FIREBASE_PROJECT_ID || 
      !process.env.FIREBASE_PRIVATE_KEY || 
      process.env.FIREBASE_PRIVATE_KEY.includes('your_private_key_here') ||
      !process.env.FIREBASE_CLIENT_EMAIL) {
    console.log('Using mock Firestore for development');
    return new MockFirestore() as any;
  }
  
  console.log('Using real Firebase Firestore');
  return admin.firestore();
};

// Get Auth instance
export const getAuth = () => {
  initializeFirebase();
  return admin.auth();
};

// Initialize Firebase on module load
initializeFirebase();

export default admin;