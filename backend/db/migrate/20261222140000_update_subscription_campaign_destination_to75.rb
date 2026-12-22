class UpdateSubscriptionCampaignDestinationTo75 < ActiveRecord::Migration[7.1]
  def up
    execute <<~SQL
      UPDATE ad_campaigns
      SET destination_url = 'https://buy.stripe.com/8x29AT23Fbln3ekdH3bQY0n', updated_at = CURRENT_TIMESTAMP
      WHERE key = 'subscription' AND destination_url = 'https://buy.stripe.com/bJe6oHaAbgFH8yEeL7bQY0m'
    SQL
  end

  def down
    execute <<~SQL
      UPDATE ad_campaigns
      SET destination_url = 'https://buy.stripe.com/bJe6oHaAbgFH8yEeL7bQY0m', updated_at = CURRENT_TIMESTAMP
      WHERE key = 'subscription' AND destination_url = 'https://buy.stripe.com/8x29AT23Fbln3ekdH3bQY0n'
    SQL
  end
end
