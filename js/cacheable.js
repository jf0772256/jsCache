
class Cacher
{
	static name = "Cacher";
	#cached= {};
	#autoPruneTimeoutInstance = null;
	constructor(ttl = 180)
	{
		console.log("Running Cache Tool... Initialized")
		this.start(ttl);
	}
	
	/**
	 * Sets a value to the cache key - will overwrite existing values if already exists
	 * @param key Key value to set
	 * @param value Value to save, Probably a Cachable which grants expiration
	 */
	set(key, value)
	{
		this.#cached[key] = value;
	}
	
	/**
	 * Fetch value from cache with the given key
	 * @param key cache key to fetch
	 * @returns {*}
	 */
	get(key)
	{
		return this.#cached[key];
	}
	
	valueAtKey(key)
	{
		return this.#cached[key] instanceof Cacheable ? this.#cached[key].value() : this.#cached[key];
	}
	
	/**
	 * detects if cache has the given key
	 * @param key cache key to find
	 * @returns {boolean}
	 */
	has(key)
	{
		return Object.keys(this.#cached).includes(key.toString());
	}
	
	/**
	 * Remove given key from cache
	 * @param key key value to remove
	 */
	drop(key)
	{
		delete this.#cached[key];
	}
	
	/**
	 * Starts the auto prune process. If in the middle of the cycle it will... start over again.
	 * It is only recommended to run this only after stopping the process using stop method. Note that auto prune starts automatically
	 * @param {number} time This is number of seconds. e.g. 3 minutes = 180. Positive non 0 integer.
	 */
	start(time)
	{
		console.log("Starting Auto Prune process...")
		this.#startAutoPrune(time);
		console.log("Auto Prune process running...");
	}
	
	/**
	 * Stops the running auto prune process. You can restart the process by either updateTTL({Integer number}) or start({Integer number}).
	 */
	stop()
	{
		console.log("Stoping Auto Prune process...")
		clearTimeout(this.#autoPruneTimeoutInstance);
		console.log("Auto Prune process has been stopped...");
	}
	
	/**
	 * Change the TTL for AutoPrune Must be an int greater than 0
	 * @param {number} time Number of seconds (we will do the math for the x1,000, for 3 min use 180) to wait before checking and clearing expired cache items
	 */
	updateTTL(time)
	{
		this.stop();
		this.start(time);
	}
	
	#checkExpired()
	{
		let values = Object.values(this.#cached).filter(value => value instanceof Cacheable);
		values.forEach(value => value.expireItem());
	}
	#pruneExpired() {
		let keys = Object.keys(this.#cached);
		keys.forEach(key => {
			let cachedItem = this.#cached[key];
			if (cachedItem instanceof Cacheable && cachedItem.expired()) this.drop(key);
		});
	}
	#startAutoPrune(time)
	{
		time *= 1000;
		this.#autoPruneTimeoutInstance = setTimeout((ttl) => {
			// go through all cached items and check if they are expired
			this.#checkExpired();
			// go through and drop expired items
			this.#pruneExpired();
			// start the countdown all over again...
			this.#startAutoPrune(ttl / 1000);
		}, time, time);
	}
}

class Cacheable {
	static name = 'Cacheable';
	#value;
	#expires;
	#isExpired = false;
	constructor(value, expiresAt = null)
	{
		this.#value = value
		this.#expires = expiresAt;
	}
	value()
	{
		return this.#value;
	}
	expireItem()
	{
		if (this.#expires !== null && Date.now() >= this.#expires) {
			//console.log("I have expired: ");
			this.#isExpired = true;
			//console.log(this);
		}
	}
	expired() { return this.#isExpired; }
}