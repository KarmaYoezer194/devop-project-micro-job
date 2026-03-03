/**
 * @typedef {('worker' | 'provider' | 'admin')} UserRole
 */

/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {UserRole} role
 * @property {string} [avatar]
 * @property {string[]} [skills]
 * @property {number} [rating]
 * @property {number} [totalRatings]
 * @property {string} [bio]
 * @property {string} [phone]
 * @property {string} [location]
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} Job
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {number} payment
 * @property {string} deadline
 * @property {('open' | 'in-progress' | 'completed' | 'cancelled')} status
 * @property {string} providerId
 * @property {string} providerName
 * @property {number} [providerRating]
 * @property {string} [workerId]
 * @property {string} [workerName]
 * @property {string} category
 * @property {string} location
 * @property {string} [image]
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} Application
 * @property {string} id
 * @property {string} jobId
 * @property {string} jobTitle
 * @property {string} workerId
 * @property {string} workerName
 * @property {number} [workerRating]
 * @property {('pending' | 'accepted' | 'rejected')} status
 * @property {Date} appliedAt
 * @property {string} [message]
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} Payment
 * @property {string} id
 * @property {string} jobId
 * @property {string} jobTitle
 * @property {number} amount
 * @property {('pending' | 'completed')} status
 * @property {Date} [paidAt]
 * @property {string} workerId
 * @property {string} providerId
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} Rating
 * @property {string} id
 * @property {string} jobId
 * @property {string} fromUserId
 * @property {string} toUserId
 * @property {number} rating
 * @property {string} [comment]
 * @property {Date} createdAt
 */

/**
 * @typedef {Object} Stats
 * @property {number} jobsCreated
 * @property {number} incomeEarned
 * @property {number} workersSupported
 * @property {number} activeJobs
 */

/**
 * @typedef {Object} Report
 * @property {string} id
 * @property {string} type
 * @property {string} reportedBy
 * @property {string} targetId
 * @property {('job' | 'user')} targetType
 * @property {string} reason
 * @property {('pending' | 'resolved' | 'dismissed')} status
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} JWTPayload
 * @property {string} userId
 * @property {string} email
 * @property {UserRole} role
 */

/**
 * @typedef {Object} ApiResponse
 * @template T
 * @property {boolean} success
 * @property {T} [data]
 * @property {string} [error]
 * @property {string} [message]
 */
