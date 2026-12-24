import { createConnector, ConnectorCategory } from '@civitas/connector-sdk'
import { publishMessage } from './lib/actions/publish-message'
import { publishMessages } from './lib/actions/publish-messages'
import { kafkaAuth } from './lib/auth'
import { newMessage } from './lib/triggers/new-message'
import { newMessagesBatch } from './lib/triggers/new-messages-batch'

export const apacheKafka = createConnector({
  displayName: 'Apache Kafka',
  description: 'Publish and consume messages on an Apache Kafka cluster.',
  logoUrl: 'asset:logos/apache-kafka.png',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  auth: kafkaAuth,
  authors: [],
  actions: [publishMessage, publishMessages],
  triggers: [newMessage, newMessagesBatch],
})
