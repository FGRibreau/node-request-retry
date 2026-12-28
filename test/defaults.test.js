'use strict';

var request = require('../');
var t = require('chai').assert;
var sinon = require('sinon');

describe('Defaults', function () {
  describe('URL with per-call options', function () {
    var url = 'https://example.test/';
    var r = request.defaults({ headers: { 'User-Agent': 'default UA' } });
    var transport;

    beforeEach(function () {
      transport = sinon.stub(request.Request, 'request').yields(null, { statusCode: 200 }, 'ok');
    });

    afterEach(function () {
      transport.restore();
    });

    it('merges headers and calls the supplied callback', function (done) {
      var options = { headers: { Referer: url } };
      r(url, options, function (err, response, body) {
        if (err) return done(err);
        t.strictEqual(body, 'ok');
        done();
      });
      t.deepEqual(transport.firstCall.args[0].headers, { 'User-Agent': 'default UA', Referer: url });
      t.deepEqual(options, { headers: { Referer: url } });
    });

    it('uses per-call options in promise mode', function () {
      return r(url, { fullResponse: false }).then(function (body) {
        t.strictEqual(body, 'ok');
      });
    });
  });

  it('should set the default options', function (done) {
    var r = request.defaults({
        json: true,
        qs: { d: "{index}" }
    });
    r('https://httpbin.org/json', function (err, response, body) {
      if (err) return done(err);
      t.strictEqual(response.statusCode, 200);
      t.isObject(body.slideshow);
      done();
    });
  });

  it('should set a default function', function (done) {
    var r = request.defaults({}, function (err, response, body) {
      if (err) return done(err);
      t.strictEqual(response.statusCode, 200);
      t.isObject(body.slideshow);
      done();
    });
    r({ url: 'https://httpbin.org/json', json: true });
  });

  it('should prefer options supplied to the call over default options', function (done) {
    var r = request.defaults({
        json: true,
        qs: { d: "foo" }
    });
    r.get({ url: 'https://httpbin.org/json', qs: { d: "{index}" } }, function (err, response, body) {
      if (err) return done(err);
      t.strictEqual(response.statusCode, 200);
      t.isObject(body.slideshow);
      done();
    });
  });

  it('should allow nesting', function (done) {
    var level0 = request.defaults({
        baseUrl: 'https://httpbin.org'
    });
    var level1 = level0.defaults({
        json: true
    });
    var level2 = level1.defaults({
        qs: { d: "{index}" },
        fullResponse: false
    });
    level2.get('/json').then(function (body) {
      t.isObject(body.slideshow);
      done();
    }).catch(done);
  });

  it('should perform "deep" defaulting', function (done) {
    var r = request.defaults({
        json: true,
        qs: { d: "{index}" }
    });
    r({ url: 'https://httpbin.org/json', qs: { x: "test" } }, function (err, response, body) {
      if (err) return done(err);
      t.strictEqual(response.statusCode, 200);
      t.isObject(body.slideshow);
      done();
    });
  });

});